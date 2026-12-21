import mongoose from 'mongoose';
import multer from 'multer';
import { env } from '../config/environment.js';
import { ApiError } from '../utils/ApiError.js';

export function notFoundHandler(req, _res, next) {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`, 'NOT_FOUND'));
}

export function errorHandler(err, _req, res, _next) {
  let statusCode = err instanceof ApiError ? err.statusCode : 500;
  let message = err instanceof ApiError ? err.message : 'Internal server error';
  let errorCode = err instanceof ApiError ? err.errorCode : 'INTERNAL_SERVER_ERROR';
  let details = err instanceof ApiError ? err.details : undefined;

  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    statusCode = 400;
    message = 'Malformed JSON request payload';
    errorCode = 'INVALID_JSON';
  } else if (err instanceof multer.MulterError) {
    statusCode = 400;
    errorCode = 'UPLOAD_ERROR';
    message =
      err.code === 'LIMIT_FILE_SIZE'
        ? `File exceeds maximum allowed size (${env.maxUploadSizeMb}MB)`
        : err.message;
  } else if (err instanceof mongoose.Error.ValidationError) {
    statusCode = 400;
    errorCode = 'VALIDATION_ERROR';
    message = Object.values(err.errors)
      .map((e) => e.message)
      .join('; ');
  } else if (err instanceof mongoose.Error.CastError) {
    statusCode = 400;
    errorCode = 'INVALID_ID';
    message = `Invalid identifier format for ${err.path}`;
  } else if (err && err.code === 11000) {
    statusCode = 409;
    errorCode = 'DUPLICATE_RECORD';
    const fields = Object.keys(err.keyPattern || {});
    message = fields.length
      ? `A record with this ${fields.join(', ')} already exists`
      : 'Duplicate record';
  }

  if (!env.isProduction && statusCode === 500 && err?.message) {
    message = err.message;
  }

  const body = {
    success: false,
    message,
    error_code: errorCode,
  };

  if (details) {
    body.details = details;
  }

  if (!env.isProduction && err?.stack && statusCode === 500) {
    body.stack = err.stack;
  }

  return res.status(statusCode).json(body);
}
