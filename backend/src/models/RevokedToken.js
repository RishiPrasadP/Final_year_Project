import mongoose from 'mongoose';

const revokedTokenSchema = new mongoose.Schema(
  {
    token_hash: { type: String, required: true, unique: true },
    user_id: { type: String, required: true, index: true },
    expires_at: { type: Date, required: true },
  },
  {
    collection: 'revoked_tokens',
    timestamps: { createdAt: 'created_at', updatedAt: false },
  },
);

revokedTokenSchema.index({ expires_at: 1 }, { expireAfterSeconds: 0 });

export const RevokedToken =
  mongoose.models.RevokedToken || mongoose.model('RevokedToken', revokedTokenSchema);
