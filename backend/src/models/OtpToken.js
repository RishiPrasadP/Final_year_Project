import mongoose from 'mongoose';

const otpTokenSchema = new mongoose.Schema(
  {
    identifier: { type: String, required: true, index: true },
    purpose: {
      type: String,
      enum: ['login', 'email_verification', 'password_reset'],
      default: 'login',
      index: true,
    },
    code_hash: { type: String, required: true },
    expires_at: { type: Date, required: true },
    attempts: { type: Number, default: 0 },
    requested_at: { type: Date, default: Date.now },
  },
  { collection: 'otp_codes' },
);

otpTokenSchema.index({ identifier: 1, purpose: 1 }, { unique: true });
otpTokenSchema.index({ expires_at: 1 }, { expireAfterSeconds: 0 });

export const OtpToken = mongoose.models.OtpToken || mongoose.model('OtpToken', otpTokenSchema);
