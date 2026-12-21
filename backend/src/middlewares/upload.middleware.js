import multer from 'multer';
import path from 'path';
import { env } from '../config/environment.js';
import { ApiError } from '../utils/ApiError.js';

const DOC_MIMES = new Set([
  'application/pdf',
  'image/jpeg',
  'image/png',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
]);
const DOC_EXTS = new Set(['.pdf', '.jpg', '.jpeg', '.png', '.docx']);

const AVATAR_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const AVATAR_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp']);

const AI_DOC_MIMES = new Set([
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'text/plain',
]);
const AI_DOC_EXTS = new Set(['.pdf', '.docx', '.txt']);

function createUploadMiddleware({ allowedMimes, allowedExts, maxSizeMb }) {
  return multer({
    storage: multer.memoryStorage(),
    limits: {
      fileSize: maxSizeMb * 1024 * 1024,
      files: 1,
    },
    fileFilter(_req, file, cb) {
      const ext = path.extname(file.originalname || '').toLowerCase();
      if (!allowedMimes.has(file.mimetype) || !allowedExts.has(ext)) {
        return cb(
          new ApiError(
            400,
            `Unsupported file type. Allowed extensions: ${Array.from(allowedExts).join(', ')}`,
            'UNSUPPORTED_FILE_TYPE',
          ),
        );
      }
      return cb(null, true);
    },
  });
}

export const documentUpload = createUploadMiddleware({
  allowedMimes: DOC_MIMES,
  allowedExts: DOC_EXTS,
  maxSizeMb: env.maxUploadSizeMb,
});

export const avatarUpload = createUploadMiddleware({
  allowedMimes: AVATAR_MIMES,
  allowedExts: AVATAR_EXTS,
  maxSizeMb: 5,
});

export const aiDocumentUpload = createUploadMiddleware({
  allowedMimes: AI_DOC_MIMES,
  allowedExts: AI_DOC_EXTS,
  maxSizeMb: env.maxAiDocumentSizeMb,
});
