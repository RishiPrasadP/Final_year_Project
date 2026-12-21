import { buildQuery, request } from '@/services/httpClient';
import type { CaseRecord, CaseTimelineItem, ComplaintRecord } from '@/types';

export const caseService = {
  list(params?: { search?: string; category?: string; status?: string; page?: number; limit?: number }): Promise<CaseRecord[]> {
    return request<CaseRecord[]>(`/cases${buildQuery(params || {})}`);
  },
  get(caseId: string): Promise<CaseRecord> {
    return request<CaseRecord>(`/cases/${caseId}`);
  },
  create(payload: {
    title: string;
    category: string;
    description: string;
    client_id?: string;
    court: string;
    state: string;
    district: string;
    lawyer_id?: string;
  }): Promise<CaseRecord> {
    return request<CaseRecord>('/cases', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  update(
    caseId: string,
    payload: {
      title?: string;
      description?: string;
      lawyer_id?: string;
      status?: string;
      next_hearing?: string | null;
      note?: string;
    },
  ): Promise<CaseRecord> {
    return request<CaseRecord>(`/cases/${caseId}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },
  archive(caseId: string): Promise<{ deleted: boolean; id: string }> {
    return request<{ deleted: boolean; id: string }>(`/cases/${caseId}`, {
      method: 'DELETE',
    });
  },
  getTimeline(caseId: string): Promise<CaseTimelineItem[]> {
    return request<CaseTimelineItem[]>(`/cases/${caseId}/timeline`);
  },
};

export const judgeService = {
  getAssignedCases(): Promise<CaseRecord[]> {
    return request<CaseRecord[]>('/judges/me/assigned-cases');
  },
};

export const complaintService = {
  listMine(): Promise<ComplaintRecord[]> {
    return request<ComplaintRecord[]>('/complaints/my');
  },
  get(complaintId: string): Promise<ComplaintRecord> {
    return request<ComplaintRecord>(`/complaints/${complaintId}`);
  },
  create(payload: {
    title: string;
    category: string;
    description: string;
    incident_date?: string;
    incident_location?: string;
    witness_name?: string;
    witness_phone?: string;
  }): Promise<ComplaintRecord> {
    return request<ComplaintRecord>('/complaints', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  update(
    complaintId: string,
    payload: Partial<{
      title: string;
      category: string;
      description: string;
      incident_date: string;
      incident_location: string;
      witness_name: string;
      witness_phone: string;
    }>,
  ): Promise<ComplaintRecord> {
    return request<ComplaintRecord>(`/complaints/${complaintId}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },
  submit(complaintId: string): Promise<ComplaintRecord> {
    return request<ComplaintRecord>(`/complaints/${complaintId}/submit`, {
      method: 'POST',
    });
  },
};
