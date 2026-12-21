import { Notification } from '../models/Notification.js';

export const notificationService = {
  async notifyUser({ userId, title, message, type = 'announcement', link = null }) {
    return Notification.create({
      user_id: String(userId),
      title,
      message,
      type,
      link,
      read: false,
    });
  },
};
