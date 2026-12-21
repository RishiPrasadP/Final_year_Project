import { z } from 'zod';

const nonEmptyTrimmed = (min = 1, max = 500) => z.string().trim().min(min).max(max);

export const registerGenericSchema = z.object({
  name: nonEmptyTrimmed(2, 120),
  email: z.string().trim().email().toLowerCase(),
  mobile: nonEmptyTrimmed(7, 20),
  password: z.string().min(8).max(128),
  role: z.enum(['client', 'user', 'lawyer', 'judge']).optional().default('client'),
  address: z.string().trim().max(300).optional(),
  aadhaar_identifier: z.string().trim().min(4).max(32).optional(),
  bar_council_id: z.string().trim().min(3).max(60).optional(),
  practice_area: z.string().trim().min(2).max(120).optional(),
  experience_years: z.coerce.number().int().min(0).max(80).optional(),
  court: z.string().trim().min(2).max(160).optional(),
  official_id: z.string().trim().min(3).max(80).optional(),
});

export const registerClientSchema = z.object({
  name: nonEmptyTrimmed(2, 120),
  mobile: nonEmptyTrimmed(7, 20),
  email: z.string().trim().email().toLowerCase(),
  aadhaar_identifier: z.string().trim().min(4).max(32),
  address: nonEmptyTrimmed(2, 300),
  password: z.string().min(8).max(128),
});

export const registerLawyerSchema = z.object({
  name: nonEmptyTrimmed(2, 120),
  bar_council_id: nonEmptyTrimmed(3, 60),
  practice_area: nonEmptyTrimmed(2, 120),
  experience_years: z.coerce.number().int().min(0).max(80),
  court: nonEmptyTrimmed(2, 160),
  mobile: nonEmptyTrimmed(7, 20),
  email: z.string().trim().email().toLowerCase(),
  password: z.string().min(8).max(128),
});

export const registerJudgeSchema = z.object({
  official_id: nonEmptyTrimmed(3, 80),
  court: nonEmptyTrimmed(2, 160),
  email: z.string().trim().email().toLowerCase(),
  mobile: nonEmptyTrimmed(7, 20),
  name: nonEmptyTrimmed(2, 120),
  password: z.string().min(8).max(128),
});

export const loginSchema = z.object({
  identifier: nonEmptyTrimmed(3, 180),
  password: z.string().min(1).max(128),
});

export const otpRequestSchema = z.object({
  identifier: nonEmptyTrimmed(3, 180),
  purpose: z.enum(['login', 'email_verification', 'password_reset']).optional().default('login'),
});

export const otpVerifySchema = z.object({
  identifier: nonEmptyTrimmed(3, 180),
  otp: z.string().trim().min(4).max(8),
  purpose: z.enum(['login', 'email_verification', 'password_reset']).optional().default('login'),
});

export const verifyEmailSchema = z.object({
  identifier: nonEmptyTrimmed(3, 180),
  otp: z.string().trim().min(4).max(8),
});

export const forgotPasswordSchema = z.object({
  identifier: nonEmptyTrimmed(3, 180),
});

export const resetPasswordSchema = z.object({
  identifier: nonEmptyTrimmed(3, 180),
  otp: z.string().trim().min(4).max(8),
  new_password: z.string().min(8).max(128),
});

export const refreshSchema = z.object({
  refresh_token: z.string().min(10).optional(),
});

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  mobile: z.string().trim().min(7).max(20).optional(),
  address: z.string().trim().max(300).optional(),
  preferences: z
    .object({
      language: z.enum(['en', 'ta', 'hi']).optional(),
      theme: z.enum(['light', 'dark']).optional(),
      notifications_email: z.boolean().optional(),
      notifications_in_app: z.boolean().optional(),
    })
    .optional(),
});

export const updatePasswordSchema = z.object({
  current_password: z.string().min(1).max(128),
  new_password: z.string().min(8).max(128),
});

export const updateAccountStatusSchema = z.object({
  user_id: nonEmptyTrimmed(12, 64),
  status: z.enum(['active', 'suspended', 'archived']),
});

export const caseCreateSchema = z.object({
  title: nonEmptyTrimmed(3, 240),
  category: nonEmptyTrimmed(2, 80),
  description: nonEmptyTrimmed(5, 5000),
  client_id: z.string().trim().min(12).max(64).optional(),
  lawyer_id: z.string().trim().min(12).max(64).optional(),
  court: nonEmptyTrimmed(2, 160),
  state: nonEmptyTrimmed(2, 100),
  district: nonEmptyTrimmed(2, 100),
  next_hearing: z.string().datetime().optional(),
});

export const caseUpdateSchema = z.object({
  title: z.string().trim().min(3).max(240).optional(),
  category: z.string().trim().min(2).max(80).optional(),
  description: z.string().trim().min(5).max(5000).optional(),
  lawyer_id: z.string().trim().min(12).max(64).nullable().optional(),
  judge_id: z.string().trim().min(12).max(64).nullable().optional(),
  status: z
    .enum([
      'FILED',
      'UNDER_REVIEW',
      'INVESTIGATION',
      'COURT_ASSIGNED',
      'HEARING_SCHEDULED',
      'JUDGMENT_PENDING',
      'CLOSED',
    ])
    .optional(),
  next_hearing: z.string().datetime().nullable().optional(),
  note: z.string().trim().max(500).optional(),
  is_archived: z.boolean().optional(),
});

export const complaintCreateSchema = z.object({
  title: nonEmptyTrimmed(3, 240),
  category: nonEmptyTrimmed(2, 80),
  description: nonEmptyTrimmed(5, 5000),
  incident_date: z.string().datetime().optional(),
  incident_location: z.string().trim().max(240).optional(),
  witness_name: z.string().trim().max(120).optional(),
  witness_phone: z.string().trim().max(20).optional(),
});

export const complaintUpdateSchema = complaintCreateSchema.partial();

export const lawyerOnboardSchema = z.object({
  bar_council_id: nonEmptyTrimmed(3, 60),
  specialization: z.array(nonEmptyTrimmed(2, 80)).min(1),
  experience_years: z.coerce.number().int().min(0).max(80),
  court: nonEmptyTrimmed(2, 160),
  location: z.string().trim().max(160).optional(),
  bio: z.string().trim().max(1500).optional(),
  available_slots: z.array(nonEmptyTrimmed(3, 80)).optional(),
  consultation_fee: z.coerce.number().min(0).max(500000).optional(),
});

export const lawyerVerifySchema = z.object({
  verified: z.boolean(),
});

export const consultationCreateSchema = z.object({
  lawyer_id: nonEmptyTrimmed(12, 64),
  case_id: z.string().trim().min(12).max(64).optional(),
  requested_slot: nonEmptyTrimmed(3, 120),
  message: z.string().trim().max(2000).optional(),
});

export const consultationUpdateSchema = z.object({
  status: z.enum(['CONFIRMED', 'ACCEPTED', 'REJECTED', 'COMPLETED', 'CANCELLED']),
  cancellation_reason: z.string().trim().max(500).optional(),
});

export const notificationPrefsSchema = z.object({
  notifications_email: z.boolean().optional(),
  notifications_in_app: z.boolean().optional(),
});

export const aiLanguageEnum = z.enum(['en', 'hi', 'ta']).default('en');

export const aiChatSchema = z.object({
  message: nonEmptyTrimmed(1, 4000),
  language: aiLanguageEnum,
  conversation_id: z.string().trim().min(12).max(64).optional(),
  case_context: z.string().trim().max(2000).optional(),
});

export const aiSummarizeSchema = z.object({
  text: nonEmptyTrimmed(30, 40000),
  title: z.string().trim().max(200).optional(),
  language: aiLanguageEnum,
});

export const aiGenerateDocumentSchema = z.object({
  template_type: z.enum([
    'legal_notice',
    'affidavit',
    'rental_agreement',
    'service_agreement',
    'general_application',
  ]),
  language: aiLanguageEnum,
  party_a: nonEmptyTrimmed(2, 200),
  party_b: z.string().trim().max(200).optional(),
  authority_or_court: z.string().trim().max(200).optional(),
  subject: nonEmptyTrimmed(3, 300),
  facts: nonEmptyTrimmed(10, 5000),
  relief_or_terms: nonEmptyTrimmed(5, 3000),
  place: z.string().trim().max(120).optional().default('New Delhi'),
  additional_details: z.string().trim().max(1500).optional(),
});

export const aiTranslateSchema = z.object({
  text: nonEmptyTrimmed(1, 12000),
  source_language: z.enum(['en', 'hi', 'ta']),
  target_language: z.enum(['en', 'hi', 'ta']),
  preserve_legal_terms: z.boolean().optional().default(true),
});

export const aiLegalSearchSchema = z.object({
  query: nonEmptyTrimmed(2, 500),
  code: z.string().trim().max(50).optional(),
  category: z.string().trim().max(80).optional(),
  limit: z.number().int().min(1).max(20).optional().default(6),
  include_ai_overview: z.boolean().optional().default(false),
  language: aiLanguageEnum,
});
