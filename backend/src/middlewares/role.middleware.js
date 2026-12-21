import { ApiError } from '../utils/ApiError.js';

export function requireRoles(...allowedRoles) {
  const allowed = new Set(allowedRoles);
  return (req, _res, next) => {
    if (!req.user) {
      return next(new ApiError(401, 'Authentication required', 'UNAUTHORIZED'));
    }
    if (!allowed.has(req.user.role)) {
      return next(new ApiError(403, 'Insufficient permissions for this action', 'FORBIDDEN'));
    }
    return next();
  };
}
