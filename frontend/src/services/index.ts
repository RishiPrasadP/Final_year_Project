import { aiService } from '@/services/ai.service';
import { authService } from '@/services/auth.service';
import { caseService, complaintService, judgeService } from '@/services/case.service';
import { consultationService, lawyerService, legalService } from '@/services/consultation.service';
import { documentService } from '@/services/document.service';
import {
  AI_API_BASE_URL,
  API_BASE_URL,
  ApiError,
  BACKEND_ROOT_URL,
  getStoredTokens,
  setStoredTokens,
} from '@/services/httpClient';
import { dashboardService, notificationService, userService } from '@/services/user.service';
import type { ApiEnvelope } from '@/types';

export {
  API_BASE_URL,
  AI_API_BASE_URL,
  BACKEND_ROOT_URL,
  ApiError,
  getStoredTokens,
  setStoredTokens,
  authService,
  userService,
  dashboardService,
  notificationService,
  caseService,
  judgeService,
  complaintService,
  documentService,
  lawyerService,
  consultationService,
  legalService,
  aiService,
};

export const apiClient = {
  baseUrl: API_BASE_URL,
  aiBaseUrl: AI_API_BASE_URL,

  async healthCheck(): Promise<{ status: string; database?: string }> {
    const res = await fetch(`${BACKEND_ROOT_URL}/health`, { credentials: 'include' });
    if (!res.ok) throw new ApiError('Health check failed', res.status);
    const json = (await res.json()) as ApiEnvelope<{ status: string; database?: string }>;
    return json.data;
  },

  auth: authService,
  users: userService,
  dashboard: dashboardService,
  cases: caseService,
  judges: judgeService,
  complaints: complaintService,
  documents: documentService,
  lawyers: lawyerService,
  consultations: consultationService,
  legal: legalService,
  ai: aiService,
  notifications: notificationService,
};
