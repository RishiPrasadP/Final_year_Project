import fs from 'fs';
import path from 'path';
import { env } from '../config/environment.js';
import { ApiError } from '../utils/ApiError.js';
import { generateRandomToken, sha256Hex } from '../utils/crypto.js';

const MAGIC_BYTES = {
  '.pdf': (buf) => buf.subarray(0, 4).toString('utf8') === '%PDF',
  '.png': (buf) =>
    buf.length >= 4 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47,
  '.jpg': (buf) => buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff,
  '.jpeg': (buf) => buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff,
  '.docx': (buf) => buf.length >= 2 && buf[0] === 0x50 && buf[1] === 0x4b,
  '.webp': (buf) =>
    buf.length >= 12 &&
    buf.subarray(0, 4).toString('utf8') === 'RIFF' &&
    buf.subarray(8, 12).toString('utf8') === 'WEBP',
};

export const storageService = {
  ensureDir(subdir) {
    const targetDir = path.resolve(env.uploadsDir, subdir);
    if (!targetDir.startsWith(path.resolve(env.uploadsDir))) {
      throw new ApiError(400, 'Invalid storage directory', 'INVALID_STORAGE_PATH');
    }
    fs.mkdirSync(targetDir, { recursive: true });
    return targetDir;
  },

  validateMagicBytes(buffer, ext) {
    const check = MAGIC_BYTES[ext.toLowerCase()];
    if (!check || !check(buffer)) {
      throw new ApiError(
        400,
        'File contents do not match the declared file extension',
        'INVALID_FILE_SIGNATURE',
      );
    }
  },

  async savePrivateFile({ buffer, originalName, subdir }) {
    const ext = path.extname(originalName || '').toLowerCase();
    this.validateMagicBytes(buffer, ext);

    const dir = this.ensureDir(subdir);
    const randomName = `${generateRandomToken(16)}${ext}`;
    const fullPath = path.join(dir, randomName);
    await fs.promises.writeFile(fullPath, buffer);

    return {
      storageKey: path.join(subdir, randomName),
      checksum: sha256Hex(buffer),
      sizeBytes: buffer.length,
    };
  },

  resolvePrivatePath(storageKey) {
    const uploadsRoot = path.resolve(env.uploadsDir);
    const resolved = path.resolve(uploadsRoot, storageKey);
    if (!resolved.startsWith(uploadsRoot + path.sep)) {
      throw new ApiError(403, 'Unauthorized storage path', 'FORBIDDEN');
    }
    return resolved;
  },

  async deletePrivateFile(storageKey) {
    if (!storageKey) return;
    try {
      const resolved = this.resolvePrivatePath(storageKey);
      if (fs.existsSync(resolved)) {
        await fs.promises.unlink(resolved);
      }
    } catch {
      // ignore missing file on cleanup
    }
  },
};
