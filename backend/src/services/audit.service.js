import { AuditLog } from '../models/AuditLog.js';

export async function recordAuditLog({
  actorId = 'anonymous',
  actorRole = 'anonymous',
  action,
  resourceType,
  resourceId = null,
  ip = null,
  metadata = {},
}) {
  try {
    await AuditLog.create({
      actor_id: String(actorId),
      actor_role: actorRole,
      action,
      resource_type: resourceType,
      resource_id: resourceId ? String(resourceId) : null,
      ip,
      metadata,
      timestamp: new Date(),
    });
  } catch {
    // Audit write failures should not crash application flow, but errors are swallowed cleanly without leaking PII.
  }
}
