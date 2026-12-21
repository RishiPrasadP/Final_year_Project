import { User } from '../models/User.js';
import { RevokedToken } from '../models/RevokedToken.js';
import { ApiError } from '../utils/ApiError.js';
import { sha256Hex } from '../utils/crypto.js';
import { verifyAccessToken } from '../utils/jwt.js';

export function extractBearerOrCookieToken(req) {
  const authHeader = req.headers.authorization;
  if (typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) {
    return { token: authHeader.slice(7).trim(), source: 'header' };
  }
  if (req.cookies?.nyayasetu_access_token) {
    return { token: req.cookies.nyayasetu_access_token, source: 'cookie' };
  }
  return { token: null, source: null };
}

export async function authenticate(req, _res, next) {
  try {
    const { token, source } = extractBearerOrCookieToken(req);
    if (!token) {
      throw new ApiError(401, 'Authentication token required', 'UNAUTHORIZED');
    }

    const decoded = verifyAccessToken(token);

    const tokenHash = sha256Hex(token);
    const revoked = await RevokedToken.findOne({
      $or: [{ token_hash: tokenHash }, { token }],
    }).lean();
    if (revoked) {
      throw new ApiError(401, 'Token has been revoked', 'TOKEN_REVOKED');
    }

    const user = await User.findById(decoded.sub);
    if (!user) {
      throw new ApiError(401, 'User account not found', 'UNAUTHORIZED');
    }
    if (user.status && user.status !== 'active') {
      throw new ApiError(403, `Account is ${user.status}`, 'ACCOUNT_INACTIVE');
    }

    req.user = user;
    req.authToken = token;
    req.authSource = source;
    return next();
  } catch (err) {
    return next(err);
  }
}
