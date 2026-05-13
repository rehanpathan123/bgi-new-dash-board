import { StatusCodes } from 'http-status-codes';

import { env } from '../config/env.js';
import { logger } from '../config/logger.js';
import { ApiError } from '../utils/ApiError.js';

export const notFoundHandler = (req, _res, next) => {
  next(ApiError.notFound(`Route not found: ${req.method} ${req.originalUrl}`));
};

// eslint-disable-next-line no-unused-vars
export const errorHandler = (err, req, res, _next) => {
  let error = err;

  if (!(error instanceof ApiError)) {
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map((e) => ({ field: e.path, message: e.message }));
      error = ApiError.badRequest('Validation failed', errors);
    } else if (error.code === 11000) {
      const field = Object.keys(error.keyValue ?? {})[0] ?? 'field';
      error = ApiError.conflict(`Duplicate value for ${field}`);
    } else if (error.name === 'CastError') {
      error = ApiError.badRequest(`Invalid ${error.path}: ${error.value}`);
    } else if (error.name === 'JsonWebTokenError') {
      error = ApiError.unauthorized('Invalid token');
    } else if (error.name === 'TokenExpiredError') {
      error = ApiError.unauthorized('Token expired');
    } else {
      error = new ApiError(
        error.statusCode ?? StatusCodes.INTERNAL_SERVER_ERROR,
        error.message ?? 'Internal Server Error',
      );
    }
  }

  if (!error.isOperational || error.statusCode >= 500) {
    logger.error(`${req.method} ${req.originalUrl} - ${error.message}\n${err.stack}`);
  }

  res.status(error.statusCode).json({
    success: false,
    message: error.message,
    errors: error.errors ?? [],
    ...(env.isProd ? {} : { stack: err.stack }),
  });
};
