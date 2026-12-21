import fs from 'fs';
import path from 'path';
import { Case } from '../models/Case.js';
import { Document } from '../models/Document.js';
import { recordAuditLog } from '../services/audit.service.js';
import { storageService } from '../services/storage.service.js';
import { ApiError } from '../utils/ApiError.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { canAccessCase } from './case.controller.js';

async function canAccessDocument(user, doc) {
  if (user.role === 'admin' || doc.owner_id === String(user._id)) {
    return true;
  }
  if (doc.case_id) {
    const linkedCase = await Case.findById(doc.case_id);
    if (linkedCase && canAccessCase(user, linkedCase)) {
      return true;
    }
  }
  return false;
}

export const documentController = {
  async uploadDocument(req, res, next) {
    try {
      if (!req.file) {
        throw new ApiError(400, 'Document file is required', 'MISSING_FILE');
      }

      const caseId = (req.query.case_id || req.body?.case_id || '').trim() || null;
      if (caseId) {
        const linkedCase = await Case.findById(caseId);
        if (!linkedCase) {
          throw new ApiError(404, 'Linked case not found', 'CASE_NOT_FOUND');
        }
        if (!canAccessCase(req.user, linkedCase)) {
          throw new ApiError(403, 'You cannot attach documents to an unauthorized case', 'FORBIDDEN');
        }
      }

      const saved = await storageService.savePrivateFile({
        buffer: req.file.buffer,
        originalName: req.file.originalname,
        subdir: 'documents',
      });

      const validCategories = new Set([
        'Evidence',
        'Petition',
        'Court Order',
        'Affidavit',
        'FIR',
        'Judgement',
        'Other',
      ]);
      const category = validCategories.has(req.body?.category) ? req.body.category : 'Other';
      const safeTitle = path.basename(req.file.originalname || 'document');

      const doc = await Document.create({
        title: safeTitle,
        owner_id: String(req.user._id),
        case_id: caseId,
        category,
        mime_type: req.file.mimetype,
        size_bytes: saved.sizeBytes,
        version: 1,
        checksum: saved.checksum,
        storage_key: saved.storageKey,
      });

      await recordAuditLog({
        actorId: String(req.user._id),
        actorRole: req.user.role,
        action: 'DOCUMENT_UPLOADED',
        resourceType: 'document',
        resourceId: String(doc._id),
        ip: req.ip,
      });

      return sendSuccess(res, 201, 'Document uploaded', doc.toJSON());
    } catch (err) {
      return next(err);
    }
  },

  async listDocuments(req, res, next) {
    try {
      const userId = String(req.user._id);
      const query = {};
      const caseId = req.query.case_id ? String(req.query.case_id) : null;

      if (caseId) {
        const linkedCase = await Case.findById(caseId);
        if (!linkedCase) {
          throw new ApiError(404, 'Case not found', 'CASE_NOT_FOUND');
        }
        if (!canAccessCase(req.user, linkedCase)) {
          throw new ApiError(403, 'Not authorized to view documents for this case', 'FORBIDDEN');
        }
        query.case_id = caseId;
      } else if (req.user.role !== 'admin') {
        query.owner_id = userId;
      }

      if (req.query.category) {
        query.category = String(req.query.category);
      }

      const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
      const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 25));
      const skip = (page - 1) * limit;

      const [docs, total] = await Promise.all([
        Document.find(query).sort({ created_at: -1 }).skip(skip).limit(limit),
        Document.countDocuments(query),
      ]);

      return sendSuccess(
        res,
        200,
        'Documents fetched',
        docs.map((d) => d.toJSON()),
        { page, limit, total, total_pages: Math.ceil(total / limit) || 1 },
      );
    } catch (err) {
      return next(err);
    }
  },

  async getDocument(req, res, next) {
    try {
      const doc = await Document.findById(req.params.id);
      if (!doc) {
        throw new ApiError(404, 'Document not found', 'DOCUMENT_NOT_FOUND');
      }
      if (!(await canAccessDocument(req.user, doc))) {
        throw new ApiError(403, 'You are not authorized to access this document', 'FORBIDDEN');
      }
      return sendSuccess(res, 200, 'Document metadata fetched', doc.toJSON());
    } catch (err) {
      return next(err);
    }
  },

  async downloadDocument(req, res, next) {
    try {
      const doc = await Document.findById(req.params.id).select('+storage_key');
      if (!doc) {
        throw new ApiError(404, 'Document not found', 'DOCUMENT_NOT_FOUND');
      }
      if (!(await canAccessDocument(req.user, doc))) {
        throw new ApiError(403, 'You are not authorized to download this document', 'FORBIDDEN');
      }

      const filePath = storageService.resolvePrivatePath(doc.storage_key);
      if (!fs.existsSync(filePath)) {
        throw new ApiError(404, 'Stored document file is unavailable', 'FILE_NOT_FOUND');
      }

      await recordAuditLog({
        actorId: String(req.user._id),
        actorRole: req.user.role,
        action: 'DOCUMENT_DOWNLOADED',
        resourceType: 'document',
        resourceId: String(doc._id),
        ip: req.ip,
      });

      res.setHeader('Content-Type', doc.mime_type);
      res.setHeader('X-Content-Type-Options', 'nosniff');
      return res.download(filePath, doc.title);
    } catch (err) {
      return next(err);
    }
  },

  async deleteDocument(req, res, next) {
    try {
      const doc = await Document.findById(req.params.id).select('+storage_key');
      if (!doc) {
        throw new ApiError(404, 'Document not found', 'DOCUMENT_NOT_FOUND');
      }
      if (req.user.role !== 'admin' && doc.owner_id !== String(req.user._id)) {
        throw new ApiError(403, 'Only the document owner or admin can delete this file', 'FORBIDDEN');
      }

      await storageService.deletePrivateFile(doc.storage_key);
      await Document.deleteOne({ _id: doc._id });

      await recordAuditLog({
        actorId: String(req.user._id),
        actorRole: req.user.role,
        action: 'DOCUMENT_DELETED',
        resourceType: 'document',
        resourceId: String(doc._id),
        ip: req.ip,
      });

      return sendSuccess(res, 200, 'Document deleted', { deleted: true });
    } catch (err) {
      return next(err);
    }
  },
};
