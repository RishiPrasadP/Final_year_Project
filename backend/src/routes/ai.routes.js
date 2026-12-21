import { Router } from 'express';
import { aiController } from '../controllers/ai.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { aiRateLimiter } from '../middlewares/rateLimit.middleware.js';
import { aiDocumentUpload } from '../middlewares/upload.middleware.js';
import { validate } from '../middlewares/validation.middleware.js';
import {
  aiChatSchema,
  aiGenerateDocumentSchema,
  aiLegalSearchSchema,
  aiSummarizeSchema,
  aiTranslateSchema,
} from '../validators/schemas.js';

const router = Router();

router.use(authenticate, aiRateLimiter);

router.get('/status', aiController.status);
router.get('/conversations', aiController.listConversations);
router.delete('/conversations/:id', aiController.deleteConversation);

router.post('/chat', validate(aiChatSchema), aiController.chat);
router.post('/chat/stream', validate(aiChatSchema), aiController.streamChat);

router.post('/documents/analyze', aiDocumentUpload.single('file'), aiController.analyzeDocument);
router.post('/documents/summarize', validate(aiSummarizeSchema), aiController.summarizeDocument);
router.post('/documents/generate', validate(aiGenerateDocumentSchema), aiController.generateDocument);

router.post('/translate', validate(aiTranslateSchema), aiController.translateText);
router.post('/legal-search', validate(aiLegalSearchSchema), aiController.legalSearch);

export default router;
