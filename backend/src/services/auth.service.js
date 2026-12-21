import bcrypt from 'bcryptjs';
import { env } from '../config/environment.js';
import { Lawyer } from '../models/Lawyer.js';
import { RevokedToken } from '../models/RevokedToken.js';
import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { generateRandomToken, sha256Hex } from '../utils/crypto.js';
import {
  getTokenExpiryDate,
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from '../utils/jwt.js';
import { recordAuditLog } from './audit.service.js';
import { otpService } from './otp.service.js';

const BCRYPT_ROUNDS = 12;

export function setAuthCookies(res, tokens) {
  const cookieOpts = {
    httpOnly: true,
    secure: env.isProduction,
    sameSite: env.isProduction ? 'strict' : 'lax',
    path: '/',
  };

  res.cookie('nyayasetu_access_token', tokens.access_token, {
    ...cookieOpts,
    maxAge: 30 * 60 * 1000,
  });

  res.cookie('nyayasetu_refresh_token', tokens.refresh_token, {
    ...cookieOpts,
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });

  res.cookie('nyayasetu_csrf', generateRandomToken(16), {
    httpOnly: false,
    secure: env.isProduction,
    sameSite: env.isProduction ? 'strict' : 'lax',
    path: '/',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

export function clearAuthCookies(res) {
  res.clearCookie('nyayasetu_access_token', { path: '/' });
  res.clearCookie('nyayasetu_refresh_token', { path: '/' });
  res.clearCookie('nyayasetu_csrf', { path: '/' });
}

export const authService = {
  buildAuthPayload(user) {
    const userJson = user.toJSON ? user.toJSON() : user;
    const access_token = signAccessToken(userJson);
    const refresh_token = signRefreshToken(userJson);
    return {
      user: userJson,
      tokens: {
        access_token,
        refresh_token,
        token_type: 'bearer',
      },
    };
  },

  async createUser({
    name,
    email,
    mobile,
    password,
    role,
    address,
    aadhaar_identifier,
    bar_council_id,
    practice_area,
    experience_years,
    court,
    official_id,
    ip,
  }) {
    if (role === 'admin') {
      throw new ApiError(403, 'Administrator self-registration is not permitted', 'ADMIN_REG_FORBIDDEN');
    }

    const normalizedRole = role === 'user' ? 'client' : role || 'client';
    const existing = await User.findOne({
      $or: [{ email: email.toLowerCase() }, { mobile }],
    }).lean();

    if (existing) {
      throw new ApiError(409, 'A user with this email or mobile already exists', 'USER_EXISTS');
    }

    const password_hash = await bcrypt.hash(password, BCRYPT_ROUNDS);
    const aadhaar_masked = aadhaar_identifier
      ? `XXXX-XXXX-${aadhaar_identifier.slice(-4)}`
      : null;

    const created = await User.create({
      name,
      email: email.toLowerCase(),
      mobile,
      role: normalizedRole,
      password_hash,
      address: address || null,
      aadhaar_masked,
      bar_council_id: bar_council_id || null,
      practice_area: practice_area || null,
      experience_years: experience_years ?? null,
      court: court || null,
      official_id: official_id || null,
    });

    if (normalizedRole === 'lawyer') {
      await Lawyer.findOneAndUpdate(
        { user_id: String(created._id) },
        {
          $set: {
            user_id: String(created._id),
            name: created.name,
            bar_council_id,
            specialization: practice_area ? [practice_area] : [],
            experience_years: experience_years ?? 0,
            court,
            verified: false,
            rating: 0,
            consultation_fee: 0,
          },
        },
        { upsert: true, new: true },
      );
    }

    await recordAuditLog({
      actorId: String(created._id),
      actorRole: created.role,
      action: 'USER_REGISTERED',
      resourceType: 'user',
      resourceId: String(created._id),
      ip,
    });

    return created.toJSON();
  },

  async login(identifier, password, ip) {
    const normalized = identifier.trim().toLowerCase();
    const user = await User.findOne({
      $or: [{ email: normalized }, { mobile: identifier.trim() }],
    }).select('+password_hash');

    if (!user) {
      throw new ApiError(401, 'Invalid credentials', 'INVALID_CREDENTIALS');
    }

    if (user.status !== 'active') {
      throw new ApiError(403, `Account is ${user.status}`, 'ACCOUNT_INACTIVE');
    }

    const matches = await bcrypt.compare(password, user.password_hash);
    if (!matches) {
      await recordAuditLog({
        actorId: String(user._id),
        actorRole: user.role,
        action: 'LOGIN_FAILED',
        resourceType: 'auth',
        ip,
      });
      throw new ApiError(401, 'Invalid credentials', 'INVALID_CREDENTIALS');
    }

    await recordAuditLog({
      actorId: String(user._id),
      actorRole: user.role,
      action: 'LOGIN_SUCCESS',
      resourceType: 'auth',
      ip,
    });

    return this.buildAuthPayload(user);
  },

  async refreshTokens(refreshToken, ip) {
    if (!refreshToken) {
      throw new ApiError(401, 'Refresh token is required', 'MISSING_REFRESH_TOKEN');
    }

    const decoded = verifyRefreshToken(refreshToken);
    const tokenHash = sha256Hex(refreshToken);

    const revoked = await RevokedToken.findOne({ token_hash: tokenHash }).lean();
    if (revoked) {
      throw new ApiError(401, 'Refresh token has already been revoked', 'TOKEN_REVOKED');
    }

    const user = await User.findById(decoded.sub);
    if (!user || user.status !== 'active') {
      throw new ApiError(401, 'Account unavailable for token refresh', 'UNAUTHORIZED');
    }

    // Rotate refresh token by revoking the old one
    await RevokedToken.create({
      token_hash: tokenHash,
      user_id: String(user._id),
      expires_at: getTokenExpiryDate(refreshToken),
    });

    await recordAuditLog({
      actorId: String(user._id),
      actorRole: user.role,
      action: 'TOKEN_REFRESHED',
      resourceType: 'auth',
      ip,
    });

    return {
      access_token: signAccessToken(user),
      refresh_token: signRefreshToken(user),
      token_type: 'bearer',
    };
  },

  async logout({ accessToken, refreshToken, userId, role, ip }) {
    const entries = [];
    if (accessToken) {
      entries.push({
        token_hash: sha256Hex(accessToken),
        user_id: String(userId),
        expires_at: getTokenExpiryDate(accessToken),
      });
    }
    if (refreshToken) {
      entries.push({
        token_hash: sha256Hex(refreshToken),
        user_id: String(userId),
        expires_at: getTokenExpiryDate(refreshToken),
      });
    }

    for (const entry of entries) {
      await RevokedToken.updateOne(
        { token_hash: entry.token_hash },
        { $setOnInsert: entry },
        { upsert: true },
      );
    }

    await recordAuditLog({
      actorId: String(userId),
      actorRole: role,
      action: 'LOGOUT',
      resourceType: 'auth',
      ip,
    });

    return { logged_out: true };
  },

  async verifyOtpAndLogin(identifier, otp, ip) {
    const user = await otpService.verifyOtp(identifier, otp, 'login');
    if (user.status !== 'active') {
      throw new ApiError(403, `Account is ${user.status}`, 'ACCOUNT_INACTIVE');
    }
    await recordAuditLog({
      actorId: String(user._id),
      actorRole: user.role,
      action: 'OTP_LOGIN_SUCCESS',
      resourceType: 'auth',
      ip,
    });
    return this.buildAuthPayload(user);
  },

  async verifyEmail(identifier, otp, ip) {
    const user = await otpService.verifyOtp(identifier, otp, 'email_verification');
    user.email_verified = true;
    await user.save();

    await recordAuditLog({
      actorId: String(user._id),
      actorRole: user.role,
      action: 'EMAIL_VERIFIED',
      resourceType: 'user',
      resourceId: String(user._id),
      ip,
    });

    return { email_verified: true, user: user.toJSON() };
  },

  async resetPassword(identifier, otp, newPassword, ip) {
    const user = await otpService.verifyOtp(identifier, otp, 'password_reset');
    user.password_hash = await bcrypt.hash(newPassword, BCRYPT_ROUNDS);
    await user.save();

    await recordAuditLog({
      actorId: String(user._id),
      actorRole: user.role,
      action: 'PASSWORD_RESET',
      resourceType: 'user',
      resourceId: String(user._id),
      ip,
    });

    return { reset: true };
  },
};
