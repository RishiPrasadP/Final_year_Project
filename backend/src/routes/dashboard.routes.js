import { Router } from 'express';
import { dashboardController } from '../controllers/dashboard.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { requireRoles } from '../middlewares/role.middleware.js';

const router = Router();

router.use(authenticate);

router.get('/summary', dashboardController.getSummary);
router.get('/activity', dashboardController.getActivity);

// Role-specific endpoints preserved for frontend compatibility
router.get('/client', requireRoles('client'), dashboardController.getSummary);
router.get('/lawyer', requireRoles('lawyer'), dashboardController.getSummary);
router.get('/judge', requireRoles('judge'), dashboardController.getSummary);
router.get('/admin', requireRoles('admin'), dashboardController.getSummary);

export default router;
