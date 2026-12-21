import { Complaint } from '../models/Complaint.js';
import { ApiError } from '../utils/ApiError.js';
import { sendSuccess } from '../utils/apiResponse.js';

export const complaintController = {
  async createComplaint(req, res, next) {
    try {
      const created = await Complaint.create({
        ...req.body,
        incident_date: req.body.incident_date ? new Date(req.body.incident_date) : null,
        client_id: String(req.user._id),
        status: 'DRAFT',
      });
      return sendSuccess(res, 201, 'Complaint draft created', created.toJSON());
    } catch (err) {
      return next(err);
    }
  },

  async updateComplaint(req, res, next) {
    try {
      const doc = await Complaint.findOne({ _id: req.params.id, client_id: String(req.user._id) });
      if (!doc) {
        throw new ApiError(404, 'Complaint not found', 'COMPLAINT_NOT_FOUND');
      }
      if (doc.status !== 'DRAFT') {
        throw new ApiError(400, 'Only draft complaints can be edited', 'INVALID_STATUS');
      }

      Object.assign(doc, req.body);
      if (req.body.incident_date) {
        doc.incident_date = new Date(req.body.incident_date);
      }
      await doc.save();
      return sendSuccess(res, 200, 'Complaint updated', doc.toJSON());
    } catch (err) {
      return next(err);
    }
  },

  async submitComplaint(req, res, next) {
    try {
      const doc = await Complaint.findOne({ _id: req.params.id, client_id: String(req.user._id) });
      if (!doc) {
        throw new ApiError(404, 'Complaint not found', 'COMPLAINT_NOT_FOUND');
      }
      if (doc.status !== 'DRAFT') {
        throw new ApiError(400, 'Complaint has already been submitted', 'ALREADY_SUBMITTED');
      }
      doc.status = 'SUBMITTED';
      await doc.save();
      return sendSuccess(res, 200, 'Complaint submitted', doc.toJSON());
    } catch (err) {
      return next(err);
    }
  },

  async listMyComplaints(req, res, next) {
    try {
      const docs = await Complaint.find({ client_id: String(req.user._id) }).sort({ updated_at: -1 });
      return sendSuccess(
        res,
        200,
        'Complaints fetched',
        docs.map((d) => d.toJSON()),
      );
    } catch (err) {
      return next(err);
    }
  },

  async getComplaint(req, res, next) {
    try {
      const doc = await Complaint.findById(req.params.id);
      if (!doc) {
        throw new ApiError(404, 'Complaint not found', 'COMPLAINT_NOT_FOUND');
      }
      if (req.user.role !== 'admin' && doc.client_id !== String(req.user._id)) {
        throw new ApiError(403, 'Not authorized to access this complaint', 'FORBIDDEN');
      }
      return sendSuccess(res, 200, 'Complaint fetched', doc.toJSON());
    } catch (err) {
      return next(err);
    }
  },
};
