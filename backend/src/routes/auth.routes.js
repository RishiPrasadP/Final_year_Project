import { Router } from 'express';
import { authController } from '../controllers/auth.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { authRateLimiter } from '../middlewares/rateLimit.middleware.js';
import { validate } from '../middlewares/validation.middleware.js';
import {
  forgotPasswordSchema,
  loginSchema,
  otpRequestSchema,
  otpVerifySchema,
  refreshSchema,
  registerClientSchema,
  registerGenericSchema,
  registerJudgeSchema,
  registerLawyerSchema,
  resetPasswordSchema,
  verifyEmailSchema,
} from '../validators/schemas.js';

const router = Router();

router.post('/register', authRateLimiter, validate(registerGenericSchema), authController.register);
router.post('/register/client', authRateLimiter, validate(registerClientSchema), authController.registerClient);
router.post('/register/lawyer', authRateLimiter, validate(registerLawyerSchema), authController.registerLawyer);
router.post('/register/judge', authRateLimiter, validate(registerJudgeSchema), authController.registerJudge);

router.post('/login', authRateLimiter, validate(loginSchema), authController.login);
router.post('/logout', authenticate, authController.logout);
router.post('/refresh', authRateLimiter, validate(refreshSchema), authController.refresh);

router.post('/request-otp', authRateLimiter, validate(otpRequestSchema), authController.requestOtp);
router.post('/verify-otp', authRateLimiter, validate(otpVerifySchema), authController.verifyOtp);
router.post('/verify-email', authRateLimiter, validate(verifyEmailSchema), authController.verifyEmail);
router.post('/forgot-password', authRateLimiter, validate(forgotPasswordSchema), authController.forgotPassword);
router.post('/reset-password', authRateLimiter, validate(resetPasswordSchema), authController.resetPassword);

router.get('/me', authenticate, authController.me);

export default router;
