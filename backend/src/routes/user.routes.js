import { Router } from 'express';
import { userController } from '../controllers/user.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { requireRoles } from '../middlewares/role.middleware.js';
import { avatarUpload } from '../middlewares/upload.middleware.js';
import { validate } from '../middlewares/validation.middleware.js';
import {
  updateAccountStatusSchema,
  updatePasswordSchema,
  updateProfileSchema,
} from '../validators/schemas.js';

const router = Router();

router.use(authenticate);

router.get('/profile', userController.getProfile);
router.get('/me', userController.getProfile);

router.patch('/profile', validate(updateProfileSchema), userController.updateProfile);
router.patch('/me', validate(updateProfileSchema), userController.updateProfile);

router.patch('/password', validate(updatePasswordSchema), userController.updatePassword);

router.post('/profile/avatar', avatarUpload.single('avatar'), userController.uploadAvatar);
router.get('/profile/avatar', userController.getAvatar);

router.patch(
  '/status',
  requireRoles('admin'),
  validate(updateAccountStatusSchema),
  userController.updateStatus,
);

export default router;
