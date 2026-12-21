import { dashboardService } from '../services/dashboard.service.js';
import { sendSuccess } from '../utils/apiResponse.js';

export const dashboardController = {
  async getSummary(req, res, next) {
    try {
      const data = await dashboardService.getSummary(req.user);
      return sendSuccess(res, 200, 'Dashboard summary fetched', data);
    } catch (err) {
      return next(err);
    }
  },

  async getActivity(req, res, next) {
    try {
      const data = await dashboardService.getActivity(req.user);
      return sendSuccess(res, 200, 'Dashboard activity fetched', data);
    } catch (err) {
      return next(err);
    }
  },
};
