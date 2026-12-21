import { Router } from 'express';
import { consultationController } from '../controllers/consultation.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { requireRoles } from '../middlewares/role.middleware.js';
import { validate } from '../middlewares/validation.middleware.js';
import { consultationCreateSchema, consultationUpdateSchema } from '../validators/schemas.js';

const router = Router();

router.use(authenticate);

router.post(
  '/',
  requireRoles('client', 'admin'),
  validate(consultationCreateSchema),
  consultationController.createConsultation,
);
router.get('/', consultationController.listConsultations);
router.get('/:id', consultationController.getConsultation);
router.patch('/:id', validate(consultationUpdateSchema), consultationController.updateConsultation);
router.delete('/:id', consultationController.deleteConsultation);

export default router;
