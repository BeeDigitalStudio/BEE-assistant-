export class ApiError extends Error {
  constructor(statusCode, message, { code = 'API_ERROR', details = undefined } = {}) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
    this.isOperational = true;
    Error.captureStackTrace?.(this, this.constructor);
  }
}

export function badRequest(message, details) {
  return new ApiError(400, message, { code: 'BAD_REQUEST', details });
}

export function unauthorized(message = 'Authentication required.') {
  return new ApiError(401, message, { code: 'UNAUTHORIZED' });
}

export function forbidden(message = 'You do not have permission to perform this action.') {
  return new ApiError(403, message, { code: 'FORBIDDEN' });
}

export function notFound(message = 'The requested resource was not found.') {
  return new ApiError(404, message, { code: 'NOT_FOUND' });
}

export function tooManyRequests(message = 'Too many requests. Please try again shortly.') {
  return new ApiError(429, message, { code: 'RATE_LIMITED' });
}

export function serviceUnavailable(message = 'Service temporarily unavailable.') {
  return new ApiError(503, message, { code: 'SERVICE_UNAVAILABLE' });
}
