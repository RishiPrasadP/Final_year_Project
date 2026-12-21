import { authService, clearAuthCookies, setAuthCookies } from '../services/auth.service.js';
import { otpService } from '../services/otp.service.js';
import { sendSuccess } from '../utils/apiResponse.js';

export const authController = {
  async register(req, res, next) {
    try {
      const user = await authService.createUser({ ...req.body, ip: req.ip });
      return sendSuccess(res, 201, 'User registered successfully', user);
    } catch (err) {
      return next(err);
    }
  },

  async registerClient(req, res, next) {
    try {
      const user = await authService.createUser({ ...req.body, role: 'client', ip: req.ip });
      return sendSuccess(res, 201, 'Client registered', user);
    } catch (err) {
      return next(err);
    }
  },

  async registerLawyer(req, res, next) {
    try {
      const user = await authService.createUser({ ...req.body, role: 'lawyer', ip: req.ip });
      return sendSuccess(res, 201, 'Lawyer registered', user);
    } catch (err) {
      return next(err);
    }
  },

  async registerJudge(req, res, next) {
    try {
      const user = await authService.createUser({ ...req.body, role: 'judge', ip: req.ip });
      return sendSuccess(res, 201, 'Judge registered', user);
    } catch (err) {
      return next(err);
    }
  },

  async login(req, res, next) {
    try {
      const auth = await authService.login(req.body.identifier, req.body.password, req.ip);
      setAuthCookies(res, auth.tokens);
      return sendSuccess(res, 200, 'Login successful', auth);
    } catch (err) {
      return next(err);
    }
  },

  async logout(req, res, next) {
    try {
      const refreshToken = req.body?.refresh_token || req.cookies?.nyayasetu_refresh_token || null;
      const data = await authService.logout({
        accessToken: req.authToken,
        refreshToken,
        userId: req.user._id,
        role: req.user.role,
        ip: req.ip,
      });
      clearAuthCookies(res);
      return sendSuccess(res, 200, 'Logged out', data);
    } catch (err) {
      return next(err);
    }
  },

  async refresh(req, res, next) {
    try {
      const refreshToken = req.body?.refresh_token || req.cookies?.nyayasetu_refresh_token;
      const tokens = await authService.refreshTokens(refreshToken, req.ip);
      setAuthCookies(res, tokens);
      return sendSuccess(res, 200, 'Token refreshed', tokens);
    } catch (err) {
      return next(err);
    }
  },

  async requestOtp(req, res, next) {
    try {
      const data = await otpService.requestOtp(req.body.identifier, req.body.purpose);
      return sendSuccess(res, 200, 'Verification code sent', data);
    } catch (err) {
      return next(err);
    }
  },

  async verifyOtp(req, res, next) {
    try {
      if (req.body.purpose === 'email_verification') {
        const data = await authService.verifyEmail(req.body.identifier, req.body.otp, req.ip);
        return sendSuccess(res, 200, 'Email verified', data);
      }
      const auth = await authService.verifyOtpAndLogin(req.body.identifier, req.body.otp, req.ip);
      setAuthCookies(res, auth.tokens);
      return sendSuccess(res, 200, 'OTP verified', auth);
    } catch (err) {
      return next(err);
    }
  },

  async verifyEmail(req, res, next) {
    try {
      const data = await authService.verifyEmail(req.body.identifier, req.body.otp, req.ip);
      return sendSuccess(res, 200, 'Email verified successfully', data);
    } catch (err) {
      return next(err);
    }
  },

  async forgotPassword(req, res, next) {
    try {
      const data = await otpService.requestOtp(req.body.identifier, 'password_reset');
      return sendSuccess(res, 200, 'Password reset code dispatched', data);
    } catch (err) {
      return next(err);
    }
  },

  async resetPassword(req, res, next) {
    try {
      const data = await authService.resetPassword(
        req.body.identifier,
        req.body.otp,
        req.body.new_password,
        req.ip,
      );
      return sendSuccess(res, 200, 'Password has been reset successfully', data);
    } catch (err) {
      return next(err);
    }
  },

  async me(req, res) {
    return sendSuccess(res, 200, 'Current user fetched', req.user.toJSON());
  },
};
