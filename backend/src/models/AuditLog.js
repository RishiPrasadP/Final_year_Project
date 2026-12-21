import mongoose from 'mongoose';

const auditLogSchema = new mongoose.Schema(
  {
    actor_id: { type: String, default: 'anonymous', index: true },
    actor_role: { type: String, default: 'anonymous' },
    action: { type: String, required: true, index: true },
    resource_type: { type: String, required: true },
    resource_id: { type: String, default: null },
    ip: { type: String, default: null },
    metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
    timestamp: { type: Date, default: Date.now, index: -1 },
  },
  { collection: 'audit_logs' },
);

export const AuditLog = mongoose.models.AuditLog || mongoose.model('AuditLog', auditLogSchema);
