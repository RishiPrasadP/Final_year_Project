import { Notification } from '../models/Notification.js';
import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { sendSuccess } from '../utils/apiResponse.js';

export const notificationController = {
  async listNotifications(req, res, next) {
    try {
      const userId = String(req.user._id);
      const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
      const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 30));
      const skip = (page - 1) * limit;

      const [docs, total, unread_count] = await Promise.all([
        Notification.find({ user_id: userId }).sort({ created_at: -1 }).skip(skip).limit(limit),
        Notification.countDocuments({ user_id: userId }),
        Notification.countDocuments({ user_id: userId, read: false }),
      ]);

      return sendSuccess(
        res,
        200,
        'Notifications fetched',
        docs.map((d) => d.toJSON()),
        { page, limit, total, unread_count },
      );
    } catch (err) {
      return next(err);
    }
  },

  async markRead(req, res, next) {
    try {
      const updated = await Notification.findOneAndUpdate(
        { _id: req.params.id, user_id: String(req.user._id) },
        { $set: { read: true } },
        { new: true },
      );
      if (!updated) {
        throw new ApiError(404, 'Notification not found', 'NOTIFICATION_NOT_FOUND');
      }
      return sendSuccess(res, 200, 'Notification marked as read', updated.toJSON());
    } catch (err) {
      return next(err);
    }
  },

  async markAllRead(req, res, next) {
    try {
      const result = await Notification.updateMany(
        { user_id: String(req.user._id), read: false },
        { $set: { read: true } },
      );
      return sendSuccess(res, 200, 'All notifications marked as read', {
        updated_count: result.modifiedCount || 0,
      });
    } catch (err) {
      return next(err);
    }
  },

  async updatePreferences(req, res, next) {
    try {
      const currentPrefs = req.user.preferences?.toObject?.() || req.user.preferences || {};
      const updated = await User.findByIdAndUpdate(
        req.user._id,
        {
          $set: {
            preferences: {
              ...currentPrefs,
              ...req.body,
            },
          },
        },
        { new: true },
      );
      return sendSuccess(res, 200, 'Notification preferences updated', updated.toJSON().preferences);
    } catch (err) {
      return next(err);
    }
  },
};
