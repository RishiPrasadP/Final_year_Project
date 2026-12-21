import { env } from '../config/environment.js';
import { ApiError } from '../utils/ApiError.js';

function buildInternalHeaders(extra = {}) {
  return {
    'X-Internal-Service-Key': env.aiServiceInternalKey,
    ...extra,
  };
}

function mapNetworkError(err, endpoint) {
  if (err instanceof ApiError) return err;
  if (err?.name === 'TimeoutError' || err?.name === 'AbortError') {
    console.error(`[aiService] Timeout calling FastAPI ${endpoint}`);
    return new ApiError(504, 'AI microservice request timed out. Please retry shortly.', 'AI_SERVICE_TIMEOUT');
  }
  console.error(`[aiService] Connectivity failure calling FastAPI ${endpoint}: ${err?.code || err?.message || 'unknown'}`);
  return new ApiError(
    503,
    'AI microservice is temporarily unavailable. Core NyayaSetu features remain operational.',
    'AI_SERVICE_UNAVAILABLE',
  );
}

async function parseErrorResponse(res, endpoint) {
  let parsed = null;
  try {
    parsed = await res.json();
  } catch {
    parsed = null;
  }
  const message = parsed?.message || `AI microservice responded with status ${res.status}`;
  const errorCode = parsed?.error_code || (res.status === 503 ? 'AI_SERVICE_UNAVAILABLE' : 'AI_SERVICE_ERROR');
  console.error(`[aiService] Upstream ${endpoint} returned HTTP ${res.status} (${errorCode})`);
  throw new ApiError(res.status, message, errorCode, parsed?.details);
}

async function postJson(endpoint, body, userId) {
  try {
    const res = await fetch(`${env.aiServiceUrl}${endpoint}`, {
      method: 'POST',
      headers: buildInternalHeaders({
        'Content-Type': 'application/json',
        ...(userId ? { 'X-User-Id': String(userId) } : {}),
      }),
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(env.aiServiceTimeoutMs),
    });
    if (!res.ok) {
      await parseErrorResponse(res, endpoint);
    }
    return await res.json();
  } catch (err) {
    throw mapNetworkError(err, endpoint);
  }
}

export const aiService = {
  async getHealth() {
    try {
      const res = await fetch(`${env.aiServiceUrl}/health`, {
        method: 'GET',
        signal: AbortSignal.timeout(5000),
      });
      if (!res.ok) {
        return { reachable: false, status: 'degraded', provider_configured: false };
      }
      const payload = await res.json();
      return { reachable: true, ...(payload.data || {}) };
    } catch {
      return { reachable: false, status: 'unavailable', provider_configured: false };
    }
  },

  chat(payload, userId) {
    return postJson('/api/v1/chat', payload, userId);
  },

  async openChatStream(payload, userId) {
    const endpoint = '/api/v1/chat/stream';
    try {
      const res = await fetch(`${env.aiServiceUrl}${endpoint}`, {
        method: 'POST',
        headers: buildInternalHeaders({
          'Content-Type': 'application/json',
          Accept: 'text/event-stream',
          ...(userId ? { 'X-User-Id': String(userId) } : {}),
        }),
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(env.aiServiceTimeoutMs),
      });
      if (!res.ok) {
        await parseErrorResponse(res, endpoint);
      }
      return res;
    } catch (err) {
      throw mapNetworkError(err, endpoint);
    }
  },

  async analyzeDocument({ buffer, originalName, mimeType, language }, userId) {
    const endpoint = '/api/v1/documents/analyze';
    try {
      const formData = new FormData();
      const blob = new Blob([buffer], { type: mimeType || 'application/octet-stream' });
      formData.append('file', blob, originalName || 'document');
      formData.append('language', language || 'en');

      const res = await fetch(`${env.aiServiceUrl}${endpoint}`, {
        method: 'POST',
        headers: buildInternalHeaders(userId ? { 'X-User-Id': String(userId) } : {}),
        body: formData,
        signal: AbortSignal.timeout(env.aiServiceTimeoutMs),
      });
      if (!res.ok) {
        await parseErrorResponse(res, endpoint);
      }
      return await res.json();
    } catch (err) {
      throw mapNetworkError(err, endpoint);
    }
  },

  summarizeDocument(payload, userId) {
    return postJson('/api/v1/documents/summarize', payload, userId);
  },

  generateDocument(payload, userId) {
    return postJson('/api/v1/documents/generate', payload, userId);
  },

  translateText(payload, userId) {
    return postJson('/api/v1/translation/translate', payload, userId);
  },

  legalSearch(payload, userId) {
    return postJson('/api/v1/legal-search/search', payload, userId);
  },
};
