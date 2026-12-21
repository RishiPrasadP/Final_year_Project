import bcrypt from 'bcryptjs';
import fs from 'fs';
import { User } from '../models/User.js';
import { RevokedToken } from '../models/RevokedToken.js';
import { recordAuditLog } from '../services/audit.service.js';
import { storageService } from '../services/storage.service.js';
import { ApiError } from '../utils/ApiError.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { sha256Hex } from '../utils/crypto.js';
import { getTokenExpiryDate } from '../utils/jwt.js';

export const userController = {
  async getProfile(req, res) {
    return sendSuccess(res, 200, 'User profile', req.user.toJSON());
  },

  async updateProfile(req, res, next) {
    try {
      const updates = {};
      if (req.body.name !== undefined) updates.name = req.body.name;
      if (req.body.mobile !== undefined) updates.mobile = req.body.mobile;
      if (req.body.address !== undefined) updates.address = req.body.address;
      if (req.body.preferences !== undefined) {
        updates.preferences = {
          ...(req.user.preferences?.toObject?.() || req.user.preferences || {}),
          ...req.body.preferences,
        };
      }

      const updated = await User.findByIdAndUpdate(
        req.user._id,
        { $set: updates },
        { new: true, runValidators: true },
      );

      await recordAuditLog({
        actorId: String(req.user._id),
        actorRole: req.user.role,
        action: 'PROFILE_UPDATED',
        resourceType: 'user',
        resourceId: String(req.user._id),
        ip: req.ip,
      });

      return sendSuccess(res, 200, 'Profile updated', updated.toJSON());
    } catch (err) {
      return next(err);
    }
  },

  async updatePassword(req, res, next) {
    try {
      const userWithHash = await User.findById(req.user._id).select('+password_hash');
      if (!userWithHash) {
        throw new ApiError(404, 'User not found', 'USER_NOT_FOUND');
      }

      const matches = await bcrypt.compare(req.body.current_password, userWithHash.password_hash);
      if (!matches) {
        throw new ApiError(401, 'Current password is incorrect', 'INVALID_CURRENT_PASSWORD');
      }

      userWithHash.password_hash = await bcrypt.hash(req.body.new_password, 12);
      await userWithHash.save();

      if (req.authToken) {
        await RevokedToken.updateOne(
          { token_hash: sha256Hex(req.authToken) },
          {
            $setOnInsert: {
              token_hash: sha256Hex(req.authToken),
              user_id: String(req.user._id),
              expires_at: getTokenExpiryDate(req.authToken),
            },
          },
          { upsert: true },
        );
      }

      await recordAuditLog({
        actorId: String(req.user._id),
        actorRole: req.user.role,
        action: 'PASSWORD_CHANGED',
        resourceType: 'user',
        resourceId: String(req.user._id),
        ip: req.ip,
      });

      return sendSuccess(res, 200, 'Password updated successfully', { updated: true });
    } catch (err) {
      return next(err);
    }
  },

  async uploadAvatar(req, res, next) {
    try {
      if (!req.file) {
        throw new ApiError(400, 'Avatar image file is required', 'MISSING_FILE');
      }

      const saved = await storageService.savePrivateFile({
        buffer: req.file.buffer,
        originalName: req.file.originalname,
        subdir: 'avatars',
      });

      const oldPath = req.user.avatar_path;
      req.user.avatar_path = saved.storageKey;
      await req.user.save();

      if (oldPath) {
        await storageService.deletePrivateFile(oldPath);
      }

      return sendSuccess(res, 200, 'Profile image updated', {
        has_avatar: true,
        checksum: saved.checksum,
      });
    } catch (err) {
      return next(err);
    }
  },

  async getAvatar(req, res, next) {
    try {
      if (!req.user.avatar_path) {
        throw new ApiError(404, 'No profile image uploaded', 'AVATAR_NOT_FOUND');
      }
      const filePath = storageService.resolvePrivatePath(req.user.avatar_path);
      if (!fs.existsSync(filePath)) {
        throw new ApiError(404, 'Avatar file unavailable', 'AVATAR_NOT_FOUND');
      }
      res.setHeader('X-Content-Type-Options', 'nosniff');
      return res.sendFile(filePath);
    } catch (err) {
      return next(err);
    }
  },

  async updateStatus(req, res, next) {
    try {
      const target = await User.findByIdAndUpdate(
        req.body.user_id,
        { $set: { status: req.body.status } },
        { new: true, runValidators: true },
      );
      if (!target) {
        throw new ApiError(404, 'Target user not found', 'USER_NOT_FOUND');
      }

      await recordAuditLog({
        actorId: String(req.user._id),
        actorRole: req.user.role,
        action: 'ACCOUNT_STATUS_CHANGED',
        resourceType: 'user',
        resourceId: String(target._id),
        ip: req.ip,
        metadata: { status: req.body.status },
      });

      return sendSuccess(res, 200, 'Account status updated', target.toJSON());
    } catch (err) {
      return next(err);
    }
  },
};
