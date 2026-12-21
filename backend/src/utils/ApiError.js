export class ApiError extends Error {
  constructor(statusCode, message, errorCode = 'REQUEST_ERROR', details = null) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.errorCode = errorCode;
    this.details = details;
    Error.captureStackTrace?.(this, ApiError);
  }
}
