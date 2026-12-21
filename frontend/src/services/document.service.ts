import { API_BASE_URL, ApiError, buildQuery, getStoredTokens, request } from '@/services/httpClient';
import type { DocumentRecord } from '@/types';

export const documentService = {
  list(caseId?: string): Promise<DocumentRecord[]> {
    return request<DocumentRecord[]>(`/documents${buildQuery({ case_id: caseId })}`);
  },
  upload(file: File, caseId?: string, category?: string): Promise<DocumentRecord> {
    const formData = new FormData();
    formData.append('file', file);
    if (category) formData.append('category', category);
    return request<DocumentRecord>(`/documents/upload${buildQuery({ case_id: caseId })}`, {
      method: 'POST',
      body: formData,
    });
  },
  getDownloadMeta(documentId: string): Promise<DocumentRecord> {
    return request<DocumentRecord>(`/documents/${documentId}`);
  },
  async downloadBinary(documentId: string, fallbackName: string): Promise<void> {
    const tokens = getStoredTokens();
    const headers = new Headers();
    if (tokens?.access_token) {
      headers.set('Authorization', `Bearer ${tokens.access_token}`);
    }
    const res = await fetch(`${API_BASE_URL}/documents/${documentId}/download`, {
      headers,
      credentials: 'include',
    });
    if (!res.ok) {
      throw new ApiError('Unable to download document', res.status);
    }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fallbackName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  },
  remove(documentId: string): Promise<{ deleted: boolean }> {
    return request<{ deleted: boolean }>(`/documents/${documentId}`, {
      method: 'DELETE',
    });
  },
};
