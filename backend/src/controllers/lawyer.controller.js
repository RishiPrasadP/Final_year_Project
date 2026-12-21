import { Lawyer } from '../models/Lawyer.js';
import { recordAuditLog } from '../services/audit.service.js';
import { notificationService } from '../services/notification.service.js';
import { ApiError } from '../utils/ApiError.js';
import { sendSuccess } from '../utils/apiResponse.js';

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export const lawyerController = {
  async listLawyers(req, res, next) {
    try {
      const query = {};
      if (req.query.specialization) {
        query.specialization = { $in: [String(req.query.specialization)] };
      }
      if (req.query.location) {
        query.location = new RegExp(escapeRegex(String(req.query.location)), 'i');
      }
      if (req.query.court) {
        query.court = new RegExp(escapeRegex(String(req.query.court)), 'i');
      }
      if (req.query.search) {
        const regex = new RegExp(escapeRegex(String(req.query.search)), 'i');
        query.$or = [{ name: regex }, { court: regex }, { location: regex }];
      }
      if (req.query.experience !== undefined) {
        const exp = Number(req.query.experience);
        if (Number.isFinite(exp)) query.experience_years = { $gte: exp };
      }
      if (req.query.rating !== undefined) {
        const r = Number(req.query.rating);
        if (Number.isFinite(r)) query.rating = { $gte: r };
      }
      if (req.query.fee !== undefined) {
        const fee = Number(req.query.fee);
        if (Number.isFinite(fee)) query.consultation_fee = { $lte: fee };
      }
      if (req.query.verified === 'true') {
        query.verified = true;
      } else if (req.query.verified === 'false') {
        query.verified = false;
      }

      const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
      const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 20));
      const skip = (page - 1) * limit;

      const [docs, total] = await Promise.all([
        Lawyer.find(query).sort({ verified: -1, experience_years: -1 }).skip(skip).limit(limit),
        Lawyer.countDocuments(query),
      ]);

      return sendSuccess(
        res,
        200,
        'Lawyers fetched',
        docs.map((d) => d.toJSON()),
        { page, limit, total, total_pages: Math.ceil(total / limit) || 1 },
      );
    } catch (err) {
      return next(err);
    }
  },

  async getLawyer(req, res, next) {
    try {
      const doc = await Lawyer.findById(req.params.id);
      if (!doc) {
        throw new ApiError(404, 'Lawyer profile not found', 'LAWYER_NOT_FOUND');
      }
      return sendSuccess(res, 200, 'Lawyer profile fetched', doc.toJSON());
    } catch (err) {
      return next(err);
    }
  },

  async onboardLawyer(req, res, next) {
    try {
      const userId = String(req.user._id);
      const existing = await Lawyer.findOne({ user_id: userId });

      const payload = {
        user_id: userId,
        name: req.user.name,
        bar_council_id: req.body.bar_council_id,
        specialization: req.body.specialization,
        experience_years: req.body.experience_years,
        court: req.body.court,
        location: req.body.location || null,
        bio: req.body.bio || null,
        available_slots: req.body.available_slots || [],
        consultation_fee: req.body.consultation_fee ?? 0,
      };

      // Do not allow self-verification; reset verified if Bar Council ID changes
      const verified =
        existing && existing.bar_council_id === req.body.bar_council_id ? existing.verified : false;

      const updated = await Lawyer.findOneAndUpdate(
        { user_id: userId },
        { $set: { ...payload, verified } },
        { upsert: true, new: true, runValidators: true },
      );

      req.user.bar_council_id = req.body.bar_council_id;
      req.user.practice_area = req.body.specialization[0] || req.user.practice_area;
      req.user.experience_years = req.body.experience_years;
      req.user.court = req.body.court;
      await req.user.save();

      await recordAuditLog({
        actorId: userId,
        actorRole: req.user.role,
        action: 'LAWYER_ONBOARDED',
        resourceType: 'lawyer',
        resourceId: String(updated._id),
        ip: req.ip,
      });

      return sendSuccess(res, 200, 'Lawyer onboarding profile saved', updated.toJSON());
    } catch (err) {
      return next(err);
    }
  },

  async verifyLawyer(req, res, next) {
    try {
      const doc = await Lawyer.findByIdAndUpdate(
        req.params.id,
        { $set: { verified: Boolean(req.body.verified) } },
        { new: true },
      );
      if (!doc) {
        throw new ApiError(404, 'Lawyer profile not found', 'LAWYER_NOT_FOUND');
      }

      await notificationService.notifyUser({
        userId: doc.user_id,
        title: doc.verified ? 'Bar Council Verification Approved' : 'Verification Status Updated',
        message: doc.verified
          ? 'Your advocate profile has been verified by an administrator.'
          : 'Your advocate verification status was marked unverified by an administrator.',
        type: 'security',
        link: '/dashboard/profile',
      });

      await recordAuditLog({
        actorId: String(req.user._id),
        actorRole: req.user.role,
        action: 'LAWYER_VERIFICATION_UPDATED',
        resourceType: 'lawyer',
        resourceId: String(doc._id),
        ip: req.ip,
        metadata: { verified: doc.verified },
      });

      return sendSuccess(res, 200, 'Lawyer verification status updated', doc.toJSON());
    } catch (err) {
      return next(err);
    }
  },
};
