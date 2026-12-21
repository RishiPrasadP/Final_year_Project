import { Router } from 'express';
import { notificationController } from '../controllers/notification.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validation.middleware.js';
import { notificationPrefsSchema } from '../validators/schemas.js';

const router = Router();

router.use(authenticate);

router.get('/', notificationController.listNotifications);
router.patch('/read-all', notificationController.markAllRead);
router.patch('/preferences', validate(notificationPrefsSchema), notificationController.updatePreferences);
router.patch('/:id/read', notificationController.markRead);

export default router;
