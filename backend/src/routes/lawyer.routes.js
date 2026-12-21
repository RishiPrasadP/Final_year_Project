import { Router } from 'express';
import { consultationController } from '../controllers/consultation.controller.js';
import { lawyerController } from '../controllers/lawyer.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { requireRoles } from '../middlewares/role.middleware.js';
import { validate } from '../middlewares/validation.middleware.js';
import {
  consultationCreateSchema,
  consultationUpdateSchema,
  lawyerOnboardSchema,
  lawyerVerifySchema,
} from '../validators/schemas.js';

const router = Router();

router.use(authenticate);

router.get('/', lawyerController.listLawyers);
router.post('/onboard', requireRoles('lawyer'), validate(lawyerOnboardSchema), lawyerController.onboardLawyer);
router.patch('/:id/verify', requireRoles('admin'), validate(lawyerVerifySchema), lawyerController.verifyLawyer);

// Compatibility aliases for existing consultation request routes
router.post(
  '/consultations/requests',
  requireRoles('client'),
  validate(consultationCreateSchema),
  consultationController.createConsultation,
);
router.patch(
  '/consultations/requests/:id',
  requireRoles('lawyer', 'admin'),
  validate(consultationUpdateSchema),
  consultationController.updateConsultation,
);

router.get('/:id', lawyerController.getLawyer);

export default router;
