import { ApiError } from '../utils/ApiError.js';

export const validate = (schema, property = 'body') => (req, _res, next) => {
  const { error, value } = schema.validate(req[property], {
    abortEarly: false,
    stripUnknown: true,
    convert: true,
  });

  if (error) {
    console.log('error', error.details);
    const errors = error.details.map((d) => ({ field: d.path.join('.'), message: d.message }));
    return next(ApiError.badRequest('Validation failed', errors));
  }

  req[property] = value;
  return next();
};
