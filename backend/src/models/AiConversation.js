import mongoose from 'mongoose';

const aiMessageSchema = new mongoose.Schema(
  {
    role: { type: String, enum: ['user', 'assistant'], required: true },
    content: { type: String, required: true, maxlength: 16000 },
    citations: [{ type: String }],
    disclaimer: { type: String },
    uncertain: { type: Boolean, default: false },
    created_at: { type: Date, default: Date.now },
  },
  { _id: false },
);

const aiConversationSchema = new mongoose.Schema(
  {
    user_id: { type: String, required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 160, default: 'New Legal Inquiry' },
    language: { type: String, enum: ['en', 'hi', 'ta'], default: 'en' },
    messages: { type: [aiMessageSchema], default: [] },
  },
  {
    collection: 'ai_conversations',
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

aiConversationSchema.index({ user_id: 1, updated_at: -1 });

export const AiConversation =
  mongoose.models.AiConversation || mongoose.model('AiConversation', aiConversationSchema);
