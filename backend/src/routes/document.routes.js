import { Router } from 'express';
import { documentController } from '../controllers/document.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { documentUpload } from '../middlewares/upload.middleware.js';

const router = Router();

router.use(authenticate);

router.post('/upload', documentUpload.single('file'), documentController.uploadDocument);
router.get('/', documentController.listDocuments);
router.get('/:id', documentController.getDocument);
router.get('/:id/download', documentController.downloadDocument);
router.delete('/:id', documentController.deleteDocument);

export default router;
