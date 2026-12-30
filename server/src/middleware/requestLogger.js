import crypto from 'node:crypto';
import { logger } from '../config/logger.js';

export function requestLogger(req, res, next) {
  const requestId = crypto.randomUUID().slice(0, 8);
  const start = Date.now();
  req.requestId = requestId;
  res.setHeader('X-Request-Id', requestId);

  res.on('finish', () => {
    logger.info('HTTP request completed', {
      requestId,
      method: req.method,
      path: req.originalUrl.split('?')[0],
      status: res.statusCode,
      durationMs: Date.now() - start,
    });
  });

  next();
}
