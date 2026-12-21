import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    mobile: { type: String, required: true, unique: true, trim: true },
    role: {
      type: String,
      enum: ['client', 'lawyer', 'judge', 'admin'],
      default: 'client',
      index: true,
    },
    password_hash: { type: String, required: true, select: false },
    email_verified: { type: Boolean, default: false },
    status: {
      type: String,
      enum: ['active', 'suspended', 'archived'],
      default: 'active',
      index: true,
    },
    address: { type: String, default: null, trim: true },
    aadhaar_masked: { type: String, default: null },
    bar_council_id: { type: String, default: null },
    practice_area: { type: String, default: null },
    experience_years: { type: Number, min: 0, default: null },
    court: { type: String, default: null },
    official_id: { type: String, default: null },
    avatar_path: { type: String, default: null },
    preferences: {
      language: { type: String, enum: ['en', 'ta', 'hi'], default: 'en' },
      theme: { type: String, enum: ['light', 'dark'], default: 'light' },
      notifications_email: { type: Boolean, default: true },
      notifications_in_app: { type: Boolean, default: true },
    },
    bookmarked_articles: { type: [String], default: [] },
  },
  {
    collection: 'users',
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
    toJSON: {
      virtuals: true,
      transform(_doc, ret) {
        ret.id = String(ret._id);
        delete ret._id;
        delete ret.__v;
        delete ret.password_hash;
        delete ret.avatar_path;
        return ret;
      },
    },
  },
);

export const User = mongoose.models.User || mongoose.model('User', userSchema);
