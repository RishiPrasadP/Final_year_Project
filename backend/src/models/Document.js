import mongoose from 'mongoose';

const documentSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    owner_id: { type: String, required: true, index: true },
    case_id: { type: String, default: null, index: true },
    category: {
      type: String,
      enum: ['Evidence', 'Petition', 'Court Order', 'Affidavit', 'FIR', 'Judgement', 'Other'],
      default: 'Other',
      index: true,
    },
    mime_type: { type: String, required: true },
    size_bytes: { type: Number, required: true, min: 0 },
    version: { type: Number, default: 1 },
    checksum: { type: String, required: true },
    storage_key: { type: String, required: true, select: false },
    gridfs_file_id: { type: String, default: null },
  },
  {
    collection: 'documents',
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
    toJSON: {
      virtuals: true,
      transform(_doc, ret) {
        ret.id = String(ret._id);
        delete ret._id;
        delete ret.__v;
        delete ret.storage_key;
        return ret;
      },
    },
  },
);

export const Document = mongoose.models.Document || mongoose.model('Document', documentSchema);
