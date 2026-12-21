import { AuditLog } from '../models/AuditLog.js';
import { Case } from '../models/Case.js';
import { Consultation } from '../models/Consultation.js';
import { Document } from '../models/Document.js';
import { Lawyer } from '../models/Lawyer.js';
import { Notification } from '../models/Notification.js';
import { User } from '../models/User.js';

function buildCaseScope(user) {
  const userId = String(user.id || user._id);
  if (user.role === 'admin') {
    return { is_archived: false };
  }
  if (user.role === 'lawyer') {
    return { is_archived: false, lawyer_id: userId };
  }
  if (user.role === 'judge') {
    return { is_archived: false, judge_id: userId };
  }
  return { is_archived: false, client_id: userId };
}

export const dashboardService = {
  async getSummary(user) {
    const userId = String(user.id || user._id);
    const caseFilter = buildCaseScope(user);

    const consultationFilter =
      user.role === 'admin'
        ? { status: 'PENDING' }
        : user.role === 'lawyer'
        ? { lawyer_id: userId, status: 'PENDING' }
        : { client_id: userId, status: 'PENDING' };

    const docFilter = user.role === 'admin' ? {} : { owner_id: userId };

    const [
      total_cases,
      completed_cases,
      pending_consultations,
      recent_documents,
      recent_notifications,
      unread_notifications,
    ] = await Promise.all([
      Case.countDocuments(caseFilter),
      Case.countDocuments({ ...caseFilter, status: 'CLOSED' }),
      Consultation.countDocuments(consultationFilter),
      Document.find(docFilter).sort({ created_at: -1 }).limit(5),
      Notification.find({ user_id: userId }).sort({ created_at: -1 }).limit(5),
      Notification.countDocuments({ user_id: userId, read: false }),
    ]);

    const active_cases = Math.max(0, total_cases - completed_cases);

    const summary = {
      total_cases,
      active_cases,
      completed_cases,
      pending_consultations,
      unread_notifications,
      recent_documents: recent_documents.map((d) => d.toJSON()),
      recent_notifications: recent_notifications.map((n) => n.toJSON()),
    };

    if (user.role === 'lawyer') {
      summary.assigned_cases = total_cases;
    } else if (user.role === 'judge') {
      summary.assigned_cases = total_cases;
      summary.pending_judgments = await Case.countDocuments({
        ...caseFilter,
        status: 'JUDGMENT_PENDING',
      });
    } else if (user.role === 'admin') {
      summary.total_users = await User.countDocuments({});
      summary.pending_lawyer_verifications = await Lawyer.countDocuments({ verified: false });
    }

    return summary;
  },

  async getActivity(user) {
    const userId = String(user.id || user._id);
    const filter = user.role === 'admin' ? {} : { actor_id: userId };
    const logs = await AuditLog.find(filter).sort({ timestamp: -1 }).limit(20).lean();
    return logs.map((l) => ({
      id: String(l._id),
      action: l.action,
      resource_type: l.resource_type,
      resource_id: l.resource_id,
      timestamp: l.timestamp,
    }));
  },
};
