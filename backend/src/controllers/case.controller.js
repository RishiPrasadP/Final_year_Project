import { Case } from '../models/Case.js';
import { recordAuditLog } from '../services/audit.service.js';
import { notificationService } from '../services/notification.service.js';
import { ApiError } from '../utils/ApiError.js';
import { sendSuccess } from '../utils/apiResponse.js';

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function canAccessCase(user, caseDoc) {
  const userId = String(user._id);
  if (user.role === 'admin') return true;
  if (user.role === 'client') return caseDoc.client_id === userId;
  if (user.role === 'lawyer') return caseDoc.lawyer_id === userId;
  if (user.role === 'judge') return caseDoc.judge_id === userId;
  return false;
}

export const caseController = {
  async createCase(req, res, next) {
    try {
      const userId = String(req.user._id);
      const clientId = req.user.role === 'client' ? userId : req.body.client_id || userId;
      const lawyerId = req.user.role === 'lawyer' ? userId : req.body.lawyer_id || null;

      const year = new Date().getUTCFullYear();
      const suffix = `${Date.now().toString().slice(-6)}${Math.floor(100 + Math.random() * 900)}`;
      const caseNumber = `NS/${year}/${suffix}`;
      const now = new Date();

      const created = await Case.create({
        case_number: caseNumber,
        title: req.body.title,
        category: req.body.category,
        description: req.body.description,
        client_id: clientId,
        lawyer_id: lawyerId,
        judge_id: null,
        court: req.body.court,
        state: req.body.state,
        district: req.body.district,
        status: 'FILED',
        filing_date: now,
        next_hearing: req.body.next_hearing ? new Date(req.body.next_hearing) : null,
        timeline: [
          {
            title: 'Case Filed',
            date: now,
            description: 'Case registered in NyayaSetu system.',
            completed: true,
          },
        ],
        history: [
          {
            action: 'CASE_CREATED',
            actor_id: userId,
            actor_role: req.user.role,
            note: `Initial status FILED`,
            timestamp: now,
          },
        ],
      });

      await recordAuditLog({
        actorId: userId,
        actorRole: req.user.role,
        action: 'CASE_CREATED',
        resourceType: 'case',
        resourceId: String(created._id),
        ip: req.ip,
      });

      return sendSuccess(res, 201, 'Case created', created.toJSON());
    } catch (err) {
      return next(err);
    }
  },

  async listCases(req, res, next) {
    try {
      const userId = String(req.user._id);
      const query = {};

      if (req.query.include_archived !== 'true' || req.user.role !== 'admin') {
        query.is_archived = false;
      }

      if (req.user.role === 'client') query.client_id = userId;
      else if (req.user.role === 'lawyer') query.lawyer_id = userId;
      else if (req.user.role === 'judge') query.judge_id = userId;

      if (req.query.category) query.category = String(req.query.category);
      if (req.query.status) query.status = String(req.query.status);
      if (req.query.search) {
        const regex = new RegExp(escapeRegex(String(req.query.search)), 'i');
        query.$or = [{ case_number: regex }, { title: regex }, { court: regex }];
      }

      const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
      const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 20));
      const skip = (page - 1) * limit;

      const [docs, total] = await Promise.all([
        Case.find(query).sort({ updated_at: -1 }).skip(skip).limit(limit),
        Case.countDocuments(query),
      ]);

      return sendSuccess(
        res,
        200,
        'Cases fetched',
        docs.map((d) => d.toJSON()),
        { page, limit, total, total_pages: Math.ceil(total / limit) || 1 },
      );
    } catch (err) {
      return next(err);
    }
  },

  async getCase(req, res, next) {
    try {
      const doc = await Case.findById(req.params.id);
      if (!doc || (doc.is_archived && req.user.role !== 'admin')) {
        throw new ApiError(404, 'Case not found', 'CASE_NOT_FOUND');
      }
      if (!canAccessCase(req.user, doc)) {
        throw new ApiError(403, 'You are not authorized to view this case', 'FORBIDDEN');
      }
      return sendSuccess(res, 200, 'Case fetched', doc.toJSON());
    } catch (err) {
      return next(err);
    }
  },

  async getCaseTimeline(req, res, next) {
    try {
      const doc = await Case.findById(req.params.id);
      if (!doc || (doc.is_archived && req.user.role !== 'admin')) {
        throw new ApiError(404, 'Case not found', 'CASE_NOT_FOUND');
      }
      if (!canAccessCase(req.user, doc)) {
        throw new ApiError(403, 'You are not authorized to view this timeline', 'FORBIDDEN');
      }
      return sendSuccess(res, 200, 'Case timeline fetched', doc.timeline || []);
    } catch (err) {
      return next(err);
    }
  },

  async updateCase(req, res, next) {
    try {
      const doc = await Case.findById(req.params.id);
      if (!doc) {
        throw new ApiError(404, 'Case not found', 'CASE_NOT_FOUND');
      }

      const userId = String(req.user._id);
      const isAuthorizedEditor =
        req.user.role === 'admin' ||
        (req.user.role === 'lawyer' && doc.lawyer_id === userId) ||
        (req.user.role === 'judge' && doc.judge_id === userId);

      if (!isAuthorizedEditor) {
        throw new ApiError(403, 'Insufficient permissions to update this case', 'FORBIDDEN');
      }

      const now = new Date();
      const prevStatus = doc.status;

      if (req.body.title !== undefined) doc.title = req.body.title;
      if (req.body.category !== undefined) doc.category = req.body.category;
      if (req.body.description !== undefined) doc.description = req.body.description;
      if (req.body.lawyer_id !== undefined && req.user.role === 'admin') {
        doc.lawyer_id = req.body.lawyer_id;
      }
      if (req.body.judge_id !== undefined && req.user.role === 'admin') {
        doc.judge_id = req.body.judge_id;
      }
      if (req.body.is_archived !== undefined && req.user.role === 'admin') {
        doc.is_archived = req.body.is_archived;
      }
      if (req.body.next_hearing !== undefined) {
        doc.next_hearing = req.body.next_hearing ? new Date(req.body.next_hearing) : null;
      }
      if (req.body.status !== undefined && req.body.status !== prevStatus) {
        doc.status = req.body.status;
        doc.timeline.push({
          title: `Status: ${req.body.status.replace(/_/g, ' ')}`,
          date: now,
          description: req.body.note || `Case status updated from ${prevStatus} to ${req.body.status}.`,
          completed: req.body.status === 'CLOSED',
        });
      }

      doc.history.push({
        action: 'CASE_UPDATED',
        actor_id: userId,
        actor_role: req.user.role,
        note: req.body.note || `Updated fields (${Object.keys(req.body).join(', ')})`,
        timestamp: now,
      });

      await doc.save();

      if (doc.client_id && doc.client_id !== userId) {
        await notificationService.notifyUser({
          userId: doc.client_id,
          title: `Case Updated: ${doc.case_number}`,
          message: `Case "${doc.title}" is now ${doc.status.replace(/_/g, ' ')}.`,
          type: 'case_update',
          link: '/dashboard/cases',
        });
      }

      await recordAuditLog({
        actorId: userId,
        actorRole: req.user.role,
        action: 'CASE_UPDATED',
        resourceType: 'case',
        resourceId: String(doc._id),
        ip: req.ip,
      });

      return sendSuccess(res, 200, 'Case updated', doc.toJSON());
    } catch (err) {
      return next(err);
    }
  },

  async deleteCase(req, res, next) {
    try {
      const doc = await Case.findById(req.params.id);
      if (!doc) {
        throw new ApiError(404, 'Case not found', 'CASE_NOT_FOUND');
      }

      const userId = String(req.user._id);
      const canArchive =
        req.user.role === 'admin' ||
        (req.user.role === 'lawyer' && doc.lawyer_id === userId) ||
        (req.user.role === 'client' && doc.client_id === userId && doc.status === 'FILED');

      if (!canArchive) {
        throw new ApiError(403, 'Not authorized to archive or delete this case', 'FORBIDDEN');
      }

      if (req.query.permanent === 'true' && req.user.role === 'admin') {
        await Case.deleteOne({ _id: doc._id });
      } else {
        doc.is_archived = true;
        doc.history.push({
          action: 'CASE_ARCHIVED',
          actor_id: userId,
          actor_role: req.user.role,
          note: 'Case archived',
          timestamp: new Date(),
        });
        await doc.save();
      }

      await recordAuditLog({
        actorId: userId,
        actorRole: req.user.role,
        action: 'CASE_ARCHIVED',
        resourceType: 'case',
        resourceId: String(doc._id),
        ip: req.ip,
      });

      return sendSuccess(res, 200, 'Case archived', { deleted: true, id: String(doc._id) });
    } catch (err) {
      return next(err);
    }
  },
};
