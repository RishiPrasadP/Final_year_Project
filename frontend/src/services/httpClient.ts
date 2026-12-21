import { env } from '@/config/env';
import type { ApiEnvelope, TokenPair } from '@/types';

export const API_BASE_URL = env.apiBaseUrl;
export const AI_API_BASE_URL = env.aiApiBaseUrl;
export const BACKEND_ROOT_URL = env.backendRootUrl;

export class ApiError extends Error {
  status: number;
  code?: string;

  constructor(message: string, status: number, code?: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

const TOKEN_STORAGE_KEY = 'nyayasetu_tokens';

export function getStoredTokens(): TokenPair | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(TOKEN_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as TokenPair) : null;
  } catch {
    return null;
  }
}

export function setStoredTokens(tokens: TokenPair | null): void {
  if (typeof window === 'undefined') return;
  if (!tokens) {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    return;
  }
  localStorage.setItem(TOKEN_STORAGE_KEY, JSON.stringify(tokens));
}

let refreshPromise: Promise<TokenPair | null> | null = null;

async function refreshAccessToken(): Promise<TokenPair | null> {
  const current = getStoredTokens();
  if (!current?.refresh_token) return null;

  if (!refreshPromise) {
    refreshPromise = (async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/auth/refresh`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ refresh_token: current.refresh_token }),
        });
        if (!res.ok) {
          setStoredTokens(null);
          return null;
        }
        const json = (await res.json()) as ApiEnvelope<TokenPair>;
        setStoredTokens(json.data);
        return json.data;
      } catch {
        setStoredTokens(null);
        return null;
      } finally {
        refreshPromise = null;
      }
    })();
  }

  return refreshPromise;
}

function extractErrorMessage(payload: unknown, fallbackStatus: number): { message: string; code?: string } {
  if (payload && typeof payload === 'object') {
    const obj = payload as Record<string, unknown>;
    if (typeof obj.message === 'string' && obj.message) {
      return { message: obj.message, code: typeof obj.error_code === 'string' ? obj.error_code : undefined };
    }
    if (typeof obj.detail === 'string') {
      return { message: obj.detail };
    }
  }
  return { message: `Request failed with status ${fallbackStatus}` };
}

export async function request<T>(
  path: string,
  options: RequestInit & { auth?: boolean; retryOn401?: boolean; baseUrl?: string } = {},
): Promise<T> {
  const { auth = true, retryOn401 = true, baseUrl = API_BASE_URL, headers, body, ...rest } = options;
  const reqHeaders = new Headers(headers);

  if (!(body instanceof FormData) && !reqHeaders.has('Content-Type')) {
    reqHeaders.set('Content-Type', 'application/json');
  }

  if (auth) {
    const tokens = getStoredTokens();
    if (tokens?.access_token) {
      reqHeaders.set('Authorization', `Bearer ${tokens.access_token}`);
    }
  }

  let response: Response;
  try {
    response = await fetch(`${baseUrl}${path}`, {
      ...rest,
      headers: reqHeaders,
      credentials: 'include',
      body,
    });
  } catch {
    throw new ApiError(
      `Unable to reach the NyayaSetu server at ${baseUrl}. Please ensure the backend service is running.`,
      0,
      'NETWORK_ERROR',
    );
  }

  if (response.status === 401 && auth && retryOn401 && baseUrl === API_BASE_URL) {
    const renewed = await refreshAccessToken();
    if (renewed?.access_token) {
      return request<T>(path, { ...options, retryOn401: false });
    }
  }

  const text = await response.text();
  let parsed: unknown = null;
  try {
    parsed = text ? JSON.parse(text) : null;
  } catch {
    parsed = null;
  }

  if (!response.ok) {
    const { message, code } = extractErrorMessage(parsed, response.status);
    throw new ApiError(message, response.status, code);
  }

  if (parsed && typeof parsed === 'object' && 'data' in parsed) {
    return (parsed as ApiEnvelope<T>).data;
  }

  return parsed as T;
}

export function buildQuery(params: Record<string, string | number | undefined | null>): string {
  const sp = new URLSearchParams();
  Object.entries(params).forEach(([key, val]) => {
    if (val !== undefined && val !== null && String(val).trim() !== '') {
      sp.set(key, String(val));
    }
  });
  const qs = sp.toString();
  return qs ? `?${qs}` : '';
}
