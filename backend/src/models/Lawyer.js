import mongoose from 'mongoose';

const lawyerSchema = new mongoose.Schema(
  {
    user_id: { type: String, required: true, unique: true, index: true },
    name: { type: String, trim: true },
    bar_council_id: { type: String, required: true, unique: true, trim: true },
    specialization: { type: [String], default: [] },
    experience_years: { type: Number, min: 0, default: 0 },
    court: { type: String, required: true, trim: true },
    location: { type: String, default: null, trim: true },
    bio: { type: String, default: null, maxlength: 1500 },
    available_slots: { type: [String], default: [] },
    consultation_fee: { type: Number, min: 0, default: 0 },
    rating: { type: Number, min: 0, max: 5, default: 0 },
    verified: { type: Boolean, default: false, index: true },
  },
  {
    collection: 'lawyers',
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
    toJSON: {
      virtuals: true,
      transform(_doc, ret) {
        ret.id = String(ret._id);
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  },
);

export const Lawyer = mongoose.models.Lawyer || mongoose.model('Lawyer', lawyerSchema);
