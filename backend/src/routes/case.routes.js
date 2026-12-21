import { Router } from 'express';
import { caseController } from '../controllers/case.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { requireRoles } from '../middlewares/role.middleware.js';
import { validate } from '../middlewares/validation.middleware.js';
import { caseCreateSchema, caseUpdateSchema } from '../validators/schemas.js';

const router = Router();

router.use(authenticate);

router.post(
  '/',
  requireRoles('client', 'lawyer', 'admin'),
  validate(caseCreateSchema),
  caseController.createCase,
);
router.get('/', caseController.listCases);
router.get('/:id', caseController.getCase);
router.get('/:id/timeline', caseController.getCaseTimeline);
router.patch(
  '/:id',
  requireRoles('lawyer', 'judge', 'admin'),
  validate(caseUpdateSchema),
  caseController.updateCase,
);
router.delete('/:id', caseController.deleteCase);

export default router;
