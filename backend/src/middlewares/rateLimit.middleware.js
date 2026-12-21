import rateLimit from 'express-rate-limit';
import { env } from '../config/environment.js';

export const globalRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: env.isTest ? 2000 : 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many requests from this IP. Please try again later.',
    error_code: 'RATE_LIMITED',
  },
});

export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: env.isTest ? 500 : 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many authentication attempts. Please try again shortly.',
    error_code: 'AUTH_RATE_LIMITED',
  },
});

export const aiRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: env.isTest ? 500 : 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'AI service rate limit exceeded. Please pause briefly before sending more requests.',
    error_code: 'AI_RATE_LIMITED',
  },
});
