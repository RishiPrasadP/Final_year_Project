import mongoose from 'mongoose';

const timelineItemSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    date: { type: Date, default: null },
    description: { type: String, required: true },
    completed: { type: Boolean, default: false },
  },
  { _id: false },
);

const historyItemSchema = new mongoose.Schema(
  {
    action: { type: String, required: true },
    actor_id: { type: String, required: true },
    actor_role: { type: String, required: true },
    note: { type: String, default: '' },
    timestamp: { type: Date, default: Date.now },
  },
  { _id: false },
);

const caseSchema = new mongoose.Schema(
  {
    case_number: { type: String, required: true, unique: true },
    title: { type: String, required: true, trim: true, maxlength: 240 },
    category: { type: String, required: true, trim: true, index: true },
    description: { type: String, required: true, maxlength: 5000 },
    client_id: { type: String, required: true, index: true },
    lawyer_id: { type: String, default: null, index: true },
    judge_id: { type: String, default: null, index: true },
    court: { type: String, required: true, trim: true },
    state: { type: String, required: true, trim: true },
    district: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: [
        'FILED',
        'UNDER_REVIEW',
        'INVESTIGATION',
        'COURT_ASSIGNED',
        'HEARING_SCHEDULED',
        'JUDGMENT_PENDING',
        'CLOSED',
      ],
      default: 'FILED',
      index: true,
    },
    is_archived: { type: Boolean, default: false, index: true },
    filing_date: { type: Date, default: Date.now },
    next_hearing: { type: Date, default: null },
    timeline: { type: [timelineItemSchema], default: [] },
    history: { type: [historyItemSchema], default: [] },
  },
  {
    collection: 'cases',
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

caseSchema.index({ title: 'text', case_number: 'text', court: 'text' });

export const Case = mongoose.models.Case || mongoose.model('Case', caseSchema);
