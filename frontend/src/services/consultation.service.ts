import { buildQuery, request } from '@/services/httpClient';
import type { ConsultationRecord, LawyerRecord, LegalArticleRecord } from '@/types';

export const lawyerService = {
  list(params?: {
    specialization?: string;
    location?: string;
    court?: string;
    experience?: number;
    rating?: number;
    fee?: number;
    verified?: boolean;
  }): Promise<LawyerRecord[]> {
    return request<LawyerRecord[]>(
      `/lawyers${buildQuery({
        ...params,
        verified: params?.verified !== undefined ? String(params.verified) : undefined,
      })}`,
    );
  },
  get(lawyerId: string): Promise<LawyerRecord> {
    return request<LawyerRecord>(`/lawyers/${lawyerId}`);
  },
};

export const consultationService = {
  list(status?: string): Promise<ConsultationRecord[]> {
    return request<ConsultationRecord[]>(`/consultations${buildQuery({ status })}`);
  },
  create(payload: {
    lawyer_id: string;
    case_id?: string;
    requested_slot: string;
    message?: string;
  }): Promise<ConsultationRecord> {
    return request<ConsultationRecord>('/consultations', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  update(
    consultationId: string,
    status: 'CONFIRMED' | 'ACCEPTED' | 'REJECTED' | 'COMPLETED' | 'CANCELLED',
    cancellation_reason?: string,
  ): Promise<ConsultationRecord> {
    return request<ConsultationRecord>(`/consultations/${consultationId}`, {
      method: 'PATCH',
      body: JSON.stringify({ status, cancellation_reason }),
    });
  },
  cancel(consultationId: string): Promise<ConsultationRecord> {
    return request<ConsultationRecord>(`/consultations/${consultationId}`, {
      method: 'DELETE',
    });
  },
};

export const legalService = {
  listArticles(params?: { search?: string; code?: string; category?: string }): Promise<LegalArticleRecord[]> {
    return request<LegalArticleRecord[]>(`/legal/articles${buildQuery(params || {})}`);
  },
  getArticle(articleId: string): Promise<LegalArticleRecord> {
    return request<LegalArticleRecord>(`/legal/articles/${articleId}`);
  },
  bookmark(articleId: string): Promise<{ bookmarked: boolean }> {
    return request<{ bookmarked: boolean }>(`/legal/bookmarks/${articleId}`, {
      method: 'POST',
    });
  },
};
