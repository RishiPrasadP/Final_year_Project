function resolveApiBaseUrl(): string {
  const configured = (
    process.env.NEXT_PUBLIC_API_BASE_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    'http://localhost:5000/api/v1'
  )
    .trim()
    .replace(/\/$/, '');

  // Support NEXT_PUBLIC_API_URL=http://localhost:5000/api while preserving Express /api/v1 routes.
  if (configured.endsWith('/api')) {
    return `${configured}/v1`;
  }

  return configured;
}

const API_BASE_URL = resolveApiBaseUrl();
const AI_API_BASE_URL = (process.env.NEXT_PUBLIC_AI_API_BASE_URL || '').trim().replace(/\/$/, '');
const BACKEND_ROOT_URL = API_BASE_URL.replace(/\/api(?:\/v\d+)?$/, '');

export const env = {
  appName: process.env.NEXT_PUBLIC_APP_NAME || 'NyayaSetu',
  apiBaseUrl: API_BASE_URL,
  apiUrl: process.env.NEXT_PUBLIC_API_URL || `${BACKEND_ROOT_URL}/api`,
  aiApiBaseUrl: AI_API_BASE_URL,
  backendRootUrl: BACKEND_ROOT_URL,
} as const;
