import { ApiError } from '../utils/ApiError.js';
import { logger } from '../config/logger.js';

export const validate = (schema, property = 'body') => (req, _res, next) => {
  const { error, value } = schema.validate(req[property], {
    abortEarly: false,
    stripUnknown: true,
    convert: true,
  });

  if (error) {
    const errors = error.details.map((d) => ({ field: d.path.join('.'), message: d.message }));
    logger.warn(`[validation] ${property} validation failed for ${req.method} ${req.path}`);
    logger.warn(`[validation] Details:`, JSON.stringify(errors, null, 2));
    logger.warn(`[validation] Request body:`, JSON.stringify(req[property], null, 2));
    return next(ApiError.badRequest('Validation failed', errors));
  }

  req[property] = value;
  return next();
};
