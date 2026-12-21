import { env } from '../config/environment.js';
import { OtpToken } from '../models/OtpToken.js';
import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { generateNumericOtp, sha256Hex } from '../utils/crypto.js';
import { emailService } from './email.service.js';

export const otpService = {
  async requestOtp(identifier, purpose = 'login') {
    const normalized = identifier.trim().toLowerCase();
    const user = await User.findOne({
      $or: [{ email: normalized }, { mobile: identifier.trim() }],
    }).lean();

    if (!user) {
      throw new ApiError(404, 'No account found for the specified email or mobile', 'USER_NOT_FOUND');
    }

    const now = new Date();
    const existing = await OtpToken.findOne({ identifier: user.email, purpose });
    if (existing?.requested_at) {
      const elapsedSeconds = (now.getTime() - new Date(existing.requested_at).getTime()) / 1000;
      if (elapsedSeconds < env.otpCooldownSeconds) {
        throw new ApiError(
          429,
          `Please wait ${Math.ceil(env.otpCooldownSeconds - elapsedSeconds)}s before requesting another OTP`,
          'OTP_COOLDOWN',
        );
      }
    }

    const code = generateNumericOtp(6);
    const expiresAt = new Date(now.getTime() + env.otpExpireMinutes * 60 * 1000);

    await OtpToken.findOneAndUpdate(
      { identifier: user.email, purpose },
      {
        $set: {
          code_hash: sha256Hex(code),
          expires_at: expiresAt,
          attempts: 0,
          requested_at: now,
        },
      },
      { upsert: true, new: true },
    );

    const subjectMap = {
      login: 'NyayaSetu Sign-In Verification Code',
      email_verification: 'NyayaSetu Email Verification Code',
      password_reset: 'NyayaSetu Password Reset Code',
    };

    try {
      await emailService.sendEmail({
        to: user.email,
        subject: subjectMap[purpose] || 'NyayaSetu Verification Code',
        text: `Your NyayaSetu verification code is ${code}. It expires in ${env.otpExpireMinutes} minutes.`,
      });
    } catch (err) {
      await OtpToken.deleteOne({ identifier: user.email, purpose });
      throw err;
    }

    return {
      sent: true,
      purpose,
      expires_in_minutes: env.otpExpireMinutes,
    };
  },

  async verifyOtp(identifier, otp, purpose = 'login') {
    const normalized = identifier.trim().toLowerCase();
    const user = await User.findOne({
      $or: [{ email: normalized }, { mobile: identifier.trim() }],
    });

    if (!user) {
      throw new ApiError(404, 'User account not found', 'USER_NOT_FOUND');
    }

    const record = await OtpToken.findOne({ identifier: user.email, purpose });
    if (!record) {
      throw new ApiError(404, 'OTP has not been requested or has expired', 'OTP_NOT_FOUND');
    }

    if (new Date(record.expires_at) < new Date()) {
      await OtpToken.deleteOne({ _id: record._id });
      throw new ApiError(400, 'OTP has expired', 'OTP_EXPIRED');
    }

    if (record.attempts >= env.otpMaxAttempts) {
      throw new ApiError(429, 'Maximum OTP verification attempts exceeded', 'OTP_MAX_ATTEMPTS');
    }

    if (sha256Hex(otp.trim()) !== record.code_hash) {
      await OtpToken.updateOne({ _id: record._id }, { $inc: { attempts: 1 } });
      throw new ApiError(400, 'Invalid OTP code', 'INVALID_OTP');
    }

    await OtpToken.deleteOne({ _id: record._id });
    return user;
  },
};
