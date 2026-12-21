import mongoose from 'mongoose';
import { Consultation } from '../models/Consultation.js';
import { Lawyer } from '../models/Lawyer.js';
import { recordAuditLog } from '../services/audit.service.js';
import { notificationService } from '../services/notification.service.js';
import { ApiError } from '../utils/ApiError.js';
import { sendSuccess } from '../utils/apiResponse.js';

const ACTIVE_BOOKING_STATUSES = ['PENDING', 'CONFIRMED', 'ACCEPTED'];

async function resolveLawyerUserId(lawyerIdentifier) {
  const filters = [{ user_id: lawyerIdentifier }];
  if (mongoose.Types.ObjectId.isValid(lawyerIdentifier)) {
    filters.push({ _id: lawyerIdentifier });
  }
  const lawyer = await Lawyer.findOne({ $or: filters }).lean();
  if (!lawyer) {
    throw new ApiError(404, 'Target advocate profile not found', 'LAWYER_NOT_FOUND');
  }
  return lawyer;
}

export const consultationController = {
  async createConsultation(req, res, next) {
    try {
      const clientId = String(req.user._id);
      const lawyer = await resolveLawyerUserId(req.body.lawyer_id);
      const lawyerUserId = String(lawyer.user_id);

      if (lawyerUserId === clientId) {
        throw new ApiError(400, 'You cannot book a consultation with yourself', 'SELF_BOOKING_FORBIDDEN');
      }

      const slot = req.body.requested_slot.trim();

      // Prevent duplicate or conflicting slot reservations
      const conflict = await Consultation.findOne({
        lawyer_id: lawyerUserId,
        requested_slot: slot,
        status: { $in: ACTIVE_BOOKING_STATUSES },
      }).lean();

      if (conflict) {
        throw new ApiError(
          409,
          'This consultation time slot is already reserved for this advocate',
          'SLOT_CONFLICT',
        );
      }

      const created = await Consultation.create({
        client_id: clientId,
        lawyer_id: lawyerUserId,
        case_id: req.body.case_id || null,
        requested_slot: slot,
        message: req.body.message || null,
        status: 'PENDING',
      });

      await notificationService.notifyUser({
        userId: lawyerUserId,
        title: 'New Consultation Request',
        message: `${req.user.name} requested a consultation for "${slot}".`,
        type: 'consultation',
        link: '/dashboard/consultations',
      });

      await recordAuditLog({
        actorId: clientId,
        actorRole: req.user.role,
        action: 'CONSULTATION_REQUESTED',
        resourceType: 'consultation',
        resourceId: String(created._id),
        ip: req.ip,
      });

      return sendSuccess(res, 201, 'Consultation request created', created.toJSON());
    } catch (err) {
      return next(err);
    }
  },

  async listConsultations(req, res, next) {
    try {
      const userId = String(req.user._id);
      const query = {};

      if (req.user.role === 'client') {
        query.client_id = userId;
      } else if (req.user.role === 'lawyer') {
        query.lawyer_id = userId;
      } else if (req.user.role !== 'admin') {
        query.$or = [{ client_id: userId }, { lawyer_id: userId }];
      }

      if (req.query.status) {
        query.status = String(req.query.status).toUpperCase();
      }

      const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
      const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 20));
      const skip = (page - 1) * limit;

      const [docs, total] = await Promise.all([
        Consultation.find(query).sort({ created_at: -1 }).skip(skip).limit(limit),
        Consultation.countDocuments(query),
      ]);

      return sendSuccess(
        res,
        200,
        'Consultations fetched',
        docs.map((d) => d.toJSON()),
        { page, limit, total, total_pages: Math.ceil(total / limit) || 1 },
      );
    } catch (err) {
      return next(err);
    }
  },

  async getConsultation(req, res, next) {
    try {
      const doc = await Consultation.findById(req.params.id);
      if (!doc) {
        throw new ApiError(404, 'Consultation not found', 'CONSULTATION_NOT_FOUND');
      }

      const userId = String(req.user._id);
      const isAuthorized =
        req.user.role === 'admin' || doc.client_id === userId || doc.lawyer_id === userId;

      if (!isAuthorized) {
        throw new ApiError(403, 'You are not authorized to view this consultation', 'FORBIDDEN');
      }

      return sendSuccess(res, 200, 'Consultation fetched', doc.toJSON());
    } catch (err) {
      return next(err);
    }
  },

  async updateConsultation(req, res, next) {
    try {
      const doc = await Consultation.findById(req.params.id);
      if (!doc) {
        throw new ApiError(404, 'Consultation not found', 'CONSULTATION_NOT_FOUND');
      }

      const userId = String(req.user._id);
      const nextStatus = req.body.status;

      const isLawyerOwner = req.user.role === 'lawyer' && doc.lawyer_id === userId;
      const isClientOwner = req.user.role === 'client' && doc.client_id === userId;
      const isAdmin = req.user.role === 'admin';

      if (!isLawyerOwner && !isClientOwner && !isAdmin) {
        throw new ApiError(403, 'Not authorized to update this consultation', 'FORBIDDEN');
      }

      if (isClientOwner && !isAdmin && nextStatus !== 'CANCELLED') {
        throw new ApiError(403, 'Clients may only cancel consultations', 'FORBIDDEN');
      }

      doc.status = nextStatus;
      if (req.body.cancellation_reason) {
        doc.cancellation_reason = req.body.cancellation_reason;
      }
      await doc.save();

      const recipientId = userId === doc.lawyer_id ? doc.client_id : doc.lawyer_id;
      await notificationService.notifyUser({
        userId: recipientId,
        title: `Consultation ${doc.status}`,
        message: `Consultation for "${doc.requested_slot}" is now ${doc.status}.`,
        type: 'consultation',
        link: '/dashboard/consultations',
      });

      await recordAuditLog({
        actorId: userId,
        actorRole: req.user.role,
        action: 'CONSULTATION_UPDATED',
        resourceType: 'consultation',
        resourceId: String(doc._id),
        ip: req.ip,
        metadata: { status: doc.status },
      });

      return sendSuccess(res, 200, 'Consultation updated', doc.toJSON());
    } catch (err) {
      return next(err);
    }
  },

  async deleteConsultation(req, res, next) {
    try {
      const doc = await Consultation.findById(req.params.id);
      if (!doc) {
        throw new ApiError(404, 'Consultation not found', 'CONSULTATION_NOT_FOUND');
      }

      const userId = String(req.user._id);
      const isAuthorized = req.user.role === 'admin' || doc.client_id === userId;
      if (!isAuthorized) {
        throw new ApiError(403, 'Only the booking client or admin can cancel/delete this consultation', 'FORBIDDEN');
      }

      doc.status = 'CANCELLED';
      await doc.save();

      return sendSuccess(res, 200, 'Consultation cancelled', doc.toJSON());
    } catch (err) {
      return next(err);
    }
  },
};
