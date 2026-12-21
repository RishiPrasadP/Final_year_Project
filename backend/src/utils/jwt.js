import jwt from 'jsonwebtoken';
import { env } from '../config/environment.js';
import { ApiError } from './ApiError.js';
import { generateRandomToken } from './crypto.js';

export function signAccessToken(user) {
  return jwt.sign(
    {
      sub: String(user.id || user._id),
      role: user.role,
      type: 'access',
      jti: generateRandomToken(12),
    },
    env.jwtAccessSecret,
    { expiresIn: env.jwtAccessExpiresIn },
  );
}

export function signRefreshToken(user) {
  return jwt.sign(
    {
      sub: String(user.id || user._id),
      role: user.role,
      type: 'refresh',
      jti: generateRandomToken(12),
    },
    env.jwtRefreshSecret,
    { expiresIn: env.jwtRefreshExpiresIn },
  );
}

export function verifyAccessToken(token) {
  try {
    const decoded = jwt.verify(token, env.jwtAccessSecret);
    if (!decoded || decoded.type !== 'access' || !decoded.sub) {
      throw new ApiError(401, 'Invalid access token', 'INVALID_TOKEN');
    }
    return decoded;
  } catch (err) {
    if (err instanceof ApiError) throw err;
    throw new ApiError(401, 'Access token expired or invalid', 'INVALID_TOKEN');
  }
}

export function verifyRefreshToken(token) {
  try {
    const decoded = jwt.verify(token, env.jwtRefreshSecret);
    if (!decoded || decoded.type !== 'refresh' || !decoded.sub) {
      throw new ApiError(401, 'Invalid refresh token', 'INVALID_REFRESH_TOKEN');
    }
    return decoded;
  } catch (err) {
    if (err instanceof ApiError) throw err;
    throw new ApiError(401, 'Refresh token expired or invalid', 'INVALID_REFRESH_TOKEN');
  }
}

export function getTokenExpiryDate(token) {
  const decoded = jwt.decode(token);
  if (decoded && typeof decoded.exp === 'number') {
    return new Date(decoded.exp * 1000);
  }
  return new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
}
