import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const backendRoot = path.resolve(__dirname, '../..');

dotenv.config({ path: path.join(backendRoot, '.env') });

const parsePositiveInt = (val, fallback) => {
  const num = Number.parseInt(val, 10);
  return Number.isFinite(num) && num > 0 ? num : fallback;
};

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  isProduction: process.env.NODE_ENV === 'production',
  isTest: process.env.NODE_ENV === 'test',
  port: parsePositiveInt(process.env.PORT, 5001),
  mongodbUri: process.env.MONGODB_URI || '',
  mongodbDatabase: process.env.MONGODB_DATABASE || 'lil',
  jwtAccessSecret:
    process.env.JWT_ACCESS_SECRET ||
    (process.env.NODE_ENV === 'production' ? '' : 'dev-access-secret-key-min-32-chars!!'),
  jwtRefreshSecret:
    process.env.JWT_REFRESH_SECRET ||
    (process.env.NODE_ENV === 'production' ? '' : 'dev-refresh-secret-key-min-32-chars!'),
  jwtAccessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '30m',
  jwtRefreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  clientUrls: (process.env.CLIENT_URL || 'http://localhost:3000')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean),
  cookieSecret:
    process.env.COOKIE_SECRET ||
    (process.env.NODE_ENV === 'production' ? '' : 'dev-cookie-secret-key-min-32-chars!!'),
  emailProvider: process.env.EMAIL_PROVIDER || '',
  emailApiKey: process.env.EMAIL_API_KEY || '',
  smtpHost: process.env.SMTP_HOST || '',
  smtpPort: parsePositiveInt(process.env.SMTP_PORT, 587),
  smtpUser: process.env.SMTP_USER || '',
  smtpPass: process.env.SMTP_PASS || '',
  emailFrom: process.env.EMAIL_FROM || 'no-reply@nyayasetu.example',
  otpExpireMinutes: parsePositiveInt(process.env.OTP_EXPIRE_MINUTES, 10),
  otpMaxAttempts: parsePositiveInt(process.env.OTP_MAX_ATTEMPTS, 5),
  otpCooldownSeconds: parsePositiveInt(process.env.OTP_REQUEST_COOLDOWN_SECONDS, 30),
  maxUploadSizeMb: parsePositiveInt(process.env.MAX_UPLOAD_SIZE_MB, 50),
  uploadsDir: path.join(backendRoot, 'uploads'),
  aiServiceUrl: (process.env.AI_SERVICE_URL || 'http://localhost:8000').replace(/\/$/, ''),
  aiServiceInternalKey:
    process.env.AI_SERVICE_INTERNAL_KEY ||
    (process.env.NODE_ENV === 'production' ? '' : 'dev-internal-service-key-min-32-chars!!'),
  aiServiceTimeoutMs: parsePositiveInt(process.env.AI_SERVICE_TIMEOUT_MS, 45000),
  maxAiDocumentSizeMb: parsePositiveInt(process.env.MAX_AI_DOCUMENT_SIZE_MB, 15),
};

export function validateEnvironment() {
  const missing = [];
  if (!env.mongodbUri) missing.push('MONGODB_URI');
  if (!env.jwtAccessSecret || env.jwtAccessSecret.length < 16) missing.push('JWT_ACCESS_SECRET');
  if (!env.jwtRefreshSecret || env.jwtRefreshSecret.length < 16) missing.push('JWT_REFRESH_SECRET');
  if (env.isProduction && (!env.cookieSecret || env.cookieSecret.length < 16)) {
    missing.push('COOKIE_SECRET');
  }
  if (env.isProduction && (!env.aiServiceInternalKey || env.aiServiceInternalKey.length < 16)) {
    missing.push('AI_SERVICE_INTERNAL_KEY');
  }
  if (missing.length > 0) {
    throw new Error(`Missing or invalid required environment variables: ${missing.join(', ')}`);
  }
}
