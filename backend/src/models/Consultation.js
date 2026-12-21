import mongoose from 'mongoose';

const consultationSchema = new mongoose.Schema(
  {
    client_id: { type: String, required: true, index: true },
    lawyer_id: { type: String, required: true, index: true },
    case_id: { type: String, default: null },
    requested_slot: { type: String, required: true, trim: true },
    message: { type: String, default: null, maxlength: 2000 },
    cancellation_reason: { type: String, default: null, maxlength: 500 },
    status: {
      type: String,
      enum: ['PENDING', 'CONFIRMED', 'ACCEPTED', 'REJECTED', 'COMPLETED', 'CANCELLED'],
      default: 'PENDING',
      index: true,
    },
  },
  {
    collection: 'appointments',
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

consultationSchema.index({ lawyer_id: 1, requested_slot: 1, status: 1 });
consultationSchema.index({ client_id: 1, lawyer_id: 1, requested_slot: 1 });

export const Consultation =
  mongoose.models.Consultation || mongoose.model('Consultation', consultationSchema);
