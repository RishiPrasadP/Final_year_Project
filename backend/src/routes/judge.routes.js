import { Router } from 'express';
import { Case } from '../models/Case.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { requireRoles } from '../middlewares/role.middleware.js';
import { sendSuccess } from '../utils/apiResponse.js';

const router = Router();

router.get('/me/assigned-cases', authenticate, requireRoles('judge'), async (req, res, next) => {
  try {
    const docs = await Case.find({ judge_id: String(req.user._id), is_archived: false }).sort({
      updated_at: -1,
    });
    return sendSuccess(
      res,
      200,
      'Assigned cases fetched',
      docs.map((d) => d.toJSON()),
    );
  } catch (err) {
    return next(err);
  }
});

export default router;
