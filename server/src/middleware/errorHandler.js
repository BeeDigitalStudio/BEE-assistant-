import { env } from '../config/env.js';
import { logger } from '../config/logger.js';
import { ApiError } from '../utils/ApiError.js';

export function notFoundHandler(req, res) {
  res.status(404).json({
    error: {
      code: 'NOT_FOUND',
      message: `Route ${req.method} ${req.originalUrl.split('?')[0]} not found.`,
    },
  });
}

export function errorHandler(err, req, res, _next) {
  // Handle malformed JSON bodies cleanly
  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({
      error: {
        code: 'INVALID_JSON',
        message: 'Request body must be valid JSON.',
      },
    });
  }

  // Handle CORS rejections
  if (err?.message === 'Origin not allowed by CORS policy.') {
    return res.status(403).json({
      error: {
        code: 'CORS_FORBIDDEN',
        message: err.message,
      },
    });
  }

  const isOperational = err instanceof ApiError || err?.isOperational;
  const statusCode = isOperational ? err.statusCode : 500;
  const code = isOperational ? err.code : 'INTERNAL_ERROR';
  const message = isOperational
    ? err.message
    : 'An unexpected error occurred. Please try again.';

  if (statusCode >= 500) {
    logger.error('Server error handled', {
      requestId: req.requestId,
      statusCode,
      code,
      error: err?.message,
      stack: env.isProd ? undefined : err?.stack,
    });
  }

  return res.status(statusCode).json({
    error: {
      code,
      message,
      ...(isOperational && err.details ? { details: err.details } : {}),
    },
  });
}
