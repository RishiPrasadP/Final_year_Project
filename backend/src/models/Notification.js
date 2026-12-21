import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema(
  {
    user_id: { type: String, required: true, index: true },
    title: { type: String, required: true, trim: true },
    message: { type: String, required: true },
    type: {
      type: String,
      enum: ['hearing', 'case_update', 'document', 'consultation', 'security', 'announcement'],
      default: 'announcement',
    },
    read: { type: Boolean, default: false, index: true },
    link: { type: String, default: null },
  },
  {
    collection: 'notifications',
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

export const Notification =
  mongoose.models.Notification || mongoose.model('Notification', notificationSchema);
