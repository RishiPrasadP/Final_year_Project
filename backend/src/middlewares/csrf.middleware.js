import { ApiError } from '../utils/ApiError.js';

const STATE_CHANGING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

/**
 * Enforces double-submit CSRF validation only when a state-changing request
 * authenticates using cookies rather than an explicit Authorization Bearer header.
 */
export function csrfProtection(req, _res, next) {
  if (!STATE_CHANGING_METHODS.has(req.method)) {
    return next();
  }

  const hasBearer =
    typeof req.headers.authorization === 'string' && req.headers.authorization.startsWith('Bearer ');
  if (hasBearer) {
    return next();
  }

  const usesAuthCookie = Boolean(req.cookies?.nyayasetu_access_token || req.cookies?.nyayasetu_refresh_token);
  if (!usesAuthCookie) {
    return next();
  }

  const csrfCookie = req.cookies?.nyayasetu_csrf;
  const csrfHeader = req.headers['x-csrf-token'];
  if (!csrfCookie || !csrfHeader || csrfCookie !== csrfHeader) {
    return next(new ApiError(403, 'Invalid or missing CSRF token', 'CSRF_FAILED'));
  }

  return next();
}
