export type UserRole = 'client' | 'lawyer' | 'judge' | 'admin';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  mobile: string;
  role: UserRole;
  address?: string | null;
  aadhaar_masked?: string | null;
  bar_council_id?: string | null;
  practice_area?: string | null;
  experience_years?: number | null;
  court?: string | null;
  official_id?: string | null;
  bookmarked_articles?: string[];
}

export interface TokenPair {
  access_token: string;
  refresh_token: string;
  token_type: string;
}

export interface AuthResponse {
  user: AuthUser;
  tokens: TokenPair;
}

export interface ApiEnvelope<T> {
  success: boolean;
  message: string;
  data: T;
}

export type BackendCaseStatus =
  | 'FILED'
  | 'UNDER_REVIEW'
  | 'INVESTIGATION'
  | 'COURT_ASSIGNED'
  | 'HEARING_SCHEDULED'
  | 'JUDGMENT_PENDING'
  | 'CLOSED';

export interface CaseTimelineItem {
  title: string;
  date?: string | null;
  description: string;
  completed: boolean;
}

export interface CaseRecord {
  id: string;
  case_number: string;
  title: string;
  category: string;
  description: string;
  client_id: string;
  lawyer_id?: string | null;
  judge_id?: string | null;
  court: string;
  state: string;
  district: string;
  status: BackendCaseStatus;
  filing_date: string;
  next_hearing?: string | null;
  timeline: CaseTimelineItem[];
}

export type ComplaintStatus =
  | 'DRAFT'
  | 'SUBMITTED'
  | 'UNDER_REVIEW'
  | 'ACCEPTED'
  | 'REJECTED'
  | 'CASE_CREATED';

export interface ComplaintRecord {
  id: string;
  title: string;
  category: string;
  description: string;
  incident_date?: string | null;
  incident_location?: string | null;
  witness_name?: string | null;
  witness_phone?: string | null;
  client_id: string;
  status: ComplaintStatus;
  created_at: string;
  updated_at: string;
  linked_case_id?: string | null;
}

export interface DocumentRecord {
  id: string;
  title: string;
  owner_id: string;
  case_id?: string | null;
  mime_type: string;
  size_bytes: number;
  version: number;
  checksum: string;
  gridfs_file_id: string;
  created_at: string;
  updated_at: string;
}

export interface LawyerRecord {
  id: string;
  user_id: string;
  name?: string;
  bar_council_id?: string;
  specialization: string[];
  experience_years: number;
  court: string;
  location?: string | null;
  rating: number;
  consultation_fee: number;
  verified: boolean;
}

export interface ConsultationRecord {
  id: string;
  client_id: string;
  lawyer_id: string;
  case_id?: string | null;
  requested_slot: string;
  message?: string | null;
  status: string;
  created_at: string;
  updated_at: string;
}

export interface LegalArticleRecord {
  id: string;
  code: string;
  title: string;
  section_number?: string;
  sectionNumber?: string;
  summary: string;
  full_text?: string;
  fullText?: string;
  key_changes?: string;
  keyChanges?: string;
  category: string;
  penalties?: string;
}

export interface NotificationRecord {
  id: string;
  user_id: string;
  title: string;
  message: string;
  type?: string;
  read: boolean;
  created_at?: string;
  timestamp?: string;
  link?: string;
}

export type SupportedAiLanguage = 'en' | 'hi' | 'ta';

export interface LegalProvisionMatch {
  id: string;
  code: string;
  section: string;
  title: string;
  summary: string;
  category: string;
  score: number;
}

export interface AIChatResponseData {
  response: string;
  citations: string[];
  disclaimer: string;
  retrieved_provisions?: LegalProvisionMatch[];
  conversation_id?: string;
  language?: SupportedAiLanguage;
  model?: string;
  provider?: string;
  uncertain?: boolean;
}

export interface AIChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  citations?: string[];
  disclaimer?: string;
  uncertain?: boolean;
  error?: boolean;
}

export interface AiConversationRecord {
  id: string;
  title: string;
  language: SupportedAiLanguage;
  messages: Array<{
    role: 'user' | 'assistant';
    content: string;
    citations?: string[];
    disclaimer?: string;
    uncertain?: boolean;
    created_at?: string;
  }>;
  created_at: string;
  updated_at: string;
}

export interface AiDocumentAnalysisResult {
  filename: string;
  file_type: string;
  char_count: number;
  word_count: number;
  extracted_preview: string;
  executive_summary: string;
  important_clauses: Array<{
    clause: string;
    explanation: string;
    risk_level: 'low' | 'medium' | 'high';
  }>;
  parties_identified: string[];
  dates_and_deadlines: string[];
  legal_terminology: Array<{ term: string; meaning: string }>;
  potential_risks: string[];
  disclaimer: string;
  model: string;
  provider: string;
}

export interface AiDocumentSummaryResult {
  executive_summary: string;
  important_legal_points: string[];
  obligations_and_responsibilities: string[];
  deadlines_and_dates: string[];
  important_clauses: string[];
  plain_language_explanations: string[];
  disclaimer: string;
  model: string;
  provider: string;
}

export type AiDocumentTemplateType =
  | 'legal_notice'
  | 'affidavit'
  | 'rental_agreement'
  | 'service_agreement'
  | 'general_application';

export interface AiDocumentGenerateResult {
  template_type: AiDocumentTemplateType;
  title: string;
  draft_text: string;
  review_checklist: string[];
  requires_lawyer_review: boolean;
  disclaimer: string;
  model: string;
  provider: string;
}

export interface AiTranslationResult {
  source_language: SupportedAiLanguage;
  target_language: SupportedAiLanguage;
  translated_text: string;
  key_legal_terms_notes: string[];
  disclaimer: string;
  model: string;
  provider: string;
}

export interface AiLegalSearchResult {
  query: string;
  results: LegalProvisionMatch[];
  ai_overview?: string | null;
  disclaimer: string;
}

export interface AiServiceStatus {
  reachable: boolean;
  status: string;
  service?: string;
  provider?: string;
  model?: string;
  provider_configured: boolean;
}

export interface DashboardMetrics {
  total_cases?: number;
  active_cases?: number;
  completed_cases?: number;
  unread_notifications?: number;
  assigned_cases?: number;
  pending_consultations?: number;
  pending_judgments?: number;
  total_users?: number;
  pending_lawyer_verifications?: number;
  recent_documents?: DocumentRecord[];
  recent_notifications?: NotificationRecord[];
}

export interface ActivityRecord {
  id: string;
  action: string;
  resource_type: string;
  resource_id?: string | null;
  timestamp: string;
}
