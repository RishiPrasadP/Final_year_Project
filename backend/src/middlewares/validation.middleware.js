import { ApiError } from '../utils/ApiError.js';

export function validate(schema, source = 'body') {
  return (req, _res, next) => {
    const result = schema.safeParse(req[source]);
    if (!result.success) {
      const details = result.error.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
      }));
      const firstMsg = details[0]
        ? `${details[0].field ? `${details[0].field}: ` : ''}${details[0].message}`
        : 'Validation failed';
      return next(new ApiError(400, firstMsg, 'VALIDATION_ERROR', details));
    }
    req[source] = result.data;
    return next();
  };
}
