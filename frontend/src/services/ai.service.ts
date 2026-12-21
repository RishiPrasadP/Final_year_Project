import { API_BASE_URL, ApiError, getStoredTokens, request } from '@/services/httpClient';
import type {
  AIChatResponseData,
  AiConversationRecord,
  AiDocumentAnalysisResult,
  AiDocumentGenerateResult,
  AiDocumentSummaryResult,
  AiDocumentTemplateType,
  AiLegalSearchResult,
  AiServiceStatus,
  AiTranslationResult,
  SupportedAiLanguage,
} from '@/types';

export interface StreamCallbacks {
  onConversationId?: (id: string) => void;
  onMeta?: (meta: { citations?: string[]; disclaimer?: string }) => void;
  onDelta?: (chunk: string) => void;
  onDone?: (payload: AIChatResponseData) => void;
}

export const aiService = {
  status(): Promise<AiServiceStatus> {
    return request<AiServiceStatus>('/ai/status');
  },

  listConversations(): Promise<AiConversationRecord[]> {
    return request<AiConversationRecord[]>('/ai/conversations');
  },

  deleteConversation(conversationId: string): Promise<{ deleted: boolean; id: string }> {
    return request<{ deleted: boolean; id: string }>(`/ai/conversations/${conversationId}`, {
      method: 'DELETE',
    });
  },

  chat(
    input:
      | string
      | {
          message: string;
          language?: SupportedAiLanguage;
          conversation_id?: string;
          case_context?: string;
        },
  ): Promise<AIChatResponseData> {
    const body = typeof input === 'string' ? { message: input, language: 'en' } : input;
    return request<AIChatResponseData>('/ai/chat', {
      method: 'POST',
      body: JSON.stringify(body),
    });
  },

  async streamChat(
    payload: {
      message: string;
      language?: SupportedAiLanguage;
      conversation_id?: string;
      case_context?: string;
    },
    callbacks: StreamCallbacks = {},
  ): Promise<AIChatResponseData> {
    const tokens = getStoredTokens();
    const headers = new Headers({
      'Content-Type': 'application/json',
      Accept: 'text/event-stream',
    });
    if (tokens?.access_token) {
      headers.set('Authorization', `Bearer ${tokens.access_token}`);
    }

    let res: Response;
    try {
      res = await fetch(`${API_BASE_URL}/ai/chat/stream`, {
        method: 'POST',
        headers,
        credentials: 'include',
        body: JSON.stringify(payload),
      });
    } catch {
      throw new ApiError('Unable to reach NyayaSetu AI service through Express.', 0, 'NETWORK_ERROR');
    }

    if (!res.ok) {
      let message = `AI request failed with status ${res.status}`;
      let code: string | undefined;
      try {
        const errJson = (await res.json()) as { message?: string; error_code?: string };
        if (errJson.message) message = errJson.message;
        code = errJson.error_code;
      } catch {
        // ignore JSON parse error
      }
      throw new ApiError(message, res.status, code);
    }

    const reader = res.body?.getReader();
    if (!reader) {
      return aiService.chat(payload);
    }

    const decoder = new TextDecoder();
    let buffer = '';
    let conversationId: string | undefined = payload.conversation_id;
    let assembledText = '';
    let citations: string[] = [];
    let disclaimer = '';

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        if (!line.startsWith('data:')) continue;
        const raw = line.slice(5).trim();
        if (!raw) continue;
        let evt: Record<string, unknown>;
        try {
          evt = JSON.parse(raw) as Record<string, unknown>;
        } catch {
          continue;
        }
        if (evt.type === 'conversation' && typeof evt.conversation_id === 'string') {
          conversationId = evt.conversation_id;
          callbacks.onConversationId?.(conversationId);
        } else if (evt.type === 'meta') {
          if (Array.isArray(evt.citations)) citations = evt.citations.map(String);
          if (typeof evt.disclaimer === 'string') disclaimer = evt.disclaimer;
          callbacks.onMeta?.({ citations, disclaimer });
        } else if (evt.type === 'delta' && typeof evt.content === 'string') {
          assembledText += evt.content;
          callbacks.onDelta?.(evt.content);
        } else if (evt.type === 'done') {
          const finalResp: AIChatResponseData = {
            response: typeof evt.response === 'string' && evt.response ? evt.response : assembledText,
            citations: Array.isArray(evt.citations) ? evt.citations.map(String) : citations,
            disclaimer: typeof evt.disclaimer === 'string' ? evt.disclaimer : disclaimer,
            conversation_id: conversationId,
            model: typeof evt.model === 'string' ? evt.model : undefined,
            provider: typeof evt.provider === 'string' ? evt.provider : undefined,
          };
          callbacks.onDone?.(finalResp);
          return finalResp;
        } else if (evt.type === 'error') {
          throw new ApiError(
            typeof evt.message === 'string' ? evt.message : 'AI streaming error',
            502,
            'AI_STREAM_ERROR',
          );
        }
      }
    }

    return {
      response: assembledText,
      citations,
      disclaimer,
      conversation_id: conversationId,
    };
  },

  analyzeDocument(file: File, language: SupportedAiLanguage = 'en'): Promise<AiDocumentAnalysisResult> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('language', language);
    return request<AiDocumentAnalysisResult>('/ai/documents/analyze', {
      method: 'POST',
      body: formData,
    });
  },

  summarizeDocument(payload: {
    text: string;
    title?: string;
    language?: SupportedAiLanguage;
  }): Promise<AiDocumentSummaryResult> {
    return request<AiDocumentSummaryResult>('/ai/documents/summarize', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  generateDocument(payload: {
    template_type: AiDocumentTemplateType;
    language?: SupportedAiLanguage;
    party_a: string;
    party_b?: string;
    authority_or_court?: string;
    subject: string;
    facts: string;
    relief_or_terms: string;
    place?: string;
    additional_details?: string;
  }): Promise<AiDocumentGenerateResult> {
    return request<AiDocumentGenerateResult>('/ai/documents/generate', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  translate(payload: {
    text: string;
    source_language: SupportedAiLanguage;
    target_language: SupportedAiLanguage;
    preserve_legal_terms?: boolean;
  }): Promise<AiTranslationResult> {
    return request<AiTranslationResult>('/ai/translate', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  legalSearch(payload: {
    query: string;
    code?: string;
    category?: string;
    limit?: number;
    include_ai_overview?: boolean;
    language?: SupportedAiLanguage;
  }): Promise<AiLegalSearchResult> {
    return request<AiLegalSearchResult>('/ai/legal-search', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
};
