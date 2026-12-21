import { Router } from 'express';
import { complaintController } from '../controllers/complaint.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { requireRoles } from '../middlewares/role.middleware.js';
import { validate } from '../middlewares/validation.middleware.js';
import { complaintCreateSchema, complaintUpdateSchema } from '../validators/schemas.js';

const router = Router();

router.use(authenticate);

router.post('/', requireRoles('client'), validate(complaintCreateSchema), complaintController.createComplaint);
router.get('/my', complaintController.listMyComplaints);
router.get('/:id', complaintController.getComplaint);
router.patch('/:id', requireRoles('client'), validate(complaintUpdateSchema), complaintController.updateComplaint);
router.post('/:id/submit', requireRoles('client'), complaintController.submitComplaint);

export default router;
