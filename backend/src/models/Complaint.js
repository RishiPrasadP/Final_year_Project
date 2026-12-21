import mongoose from 'mongoose';

const complaintSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 240 },
    category: { type: String, required: true, trim: true },
    description: { type: String, required: true, maxlength: 5000 },
    incident_date: { type: Date, default: null },
    incident_location: { type: String, default: null },
    witness_name: { type: String, default: null },
    witness_phone: { type: String, default: null },
    client_id: { type: String, required: true, index: true },
    status: {
      type: String,
      enum: ['DRAFT', 'SUBMITTED', 'UNDER_REVIEW', 'ACCEPTED', 'REJECTED', 'CASE_CREATED'],
      default: 'DRAFT',
      index: true,
    },
    linked_case_id: { type: String, default: null },
  },
  {
    collection: 'complaints',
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

export const Complaint = mongoose.models.Complaint || mongoose.model('Complaint', complaintSchema);
