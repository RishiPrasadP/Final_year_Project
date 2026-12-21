import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';

import { corsOptions } from './config/cors.js';
import { isDatabaseConnected } from './config/database.js';
import { env } from './config/environment.js';
import { csrfProtection } from './middlewares/csrf.middleware.js';
import { errorHandler, notFoundHandler } from './middlewares/error.middleware.js';
import { globalRateLimiter } from './middlewares/rateLimit.middleware.js';
import { sanitizeRequest } from './middlewares/sanitize.middleware.js';

import authRoutes from './routes/auth.routes.js';
import aiRoutes from './routes/ai.routes.js';
import caseRoutes from './routes/case.routes.js';
import complaintRoutes from './routes/complaint.routes.js';
import consultationRoutes from './routes/consultation.routes.js';
import dashboardRoutes from './routes/dashboard.routes.js';
import documentRoutes from './routes/document.routes.js';
import judgeRoutes from './routes/judge.routes.js';
import lawyerRoutes from './routes/lawyer.routes.js';
import legalRoutes from './routes/legal.routes.js';
import notificationRoutes from './routes/notification.routes.js';
import userRoutes from './routes/user.routes.js';
import { sendSuccess } from './utils/apiResponse.js';

export function createApp() {
  const app = express();

  app.set('trust proxy', 1);

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    }),
  );
  app.use(cors(corsOptions));
  app.use(globalRateLimiter);

  if (!env.isTest) {
    app.use(morgan(env.isProduction ? 'combined' : 'dev'));
  }

  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true, limit: '1mb' }));
  app.use(cookieParser(env.cookieSecret));
  app.use(sanitizeRequest);
  app.use(csrfProtection);

  app.get('/health', (_req, res) => {
    const dbReady = isDatabaseConnected();
    return sendSuccess(res, dbReady ? 200 : 503, dbReady ? 'Service healthy' : 'Database disconnected', {
      status: dbReady ? 'ok' : 'degraded',
      service: 'nyayasetu-express-backend',
      database: dbReady ? 'connected' : 'disconnected',
    });
  });

  const apiV1 = express.Router();
  apiV1.use('/auth', authRoutes);
  apiV1.use('/users', userRoutes);
  apiV1.use('/cases', caseRoutes);
  apiV1.use('/complaints', complaintRoutes);
  apiV1.use('/documents', documentRoutes);
  apiV1.use('/lawyers', lawyerRoutes);
  apiV1.use('/consultations', consultationRoutes);
  apiV1.use('/notifications', notificationRoutes);
  apiV1.use('/dashboard', dashboardRoutes);
  apiV1.use('/judges', judgeRoutes);
  apiV1.use('/legal', legalRoutes);
  apiV1.use('/ai', aiRoutes);

  app.use('/api/v1', apiV1);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
