import rateLimit from 'express-rate-limit';
import { env } from '../config/env.js';

const buildLimiter = (max, message) =>
  rateLimit({
    windowMs: env.rateLimit.windowMs,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    skip: () => env.isTest,
    message: {
      error: {
        code: 'RATE_LIMITED',
        message,
      },
    },
  });

export const generalLimiter = buildLimiter(
  env.rateLimit.generalMax,
  'Too many requests. Please slow down and try again shortly.'
);

export const chatLimiter = buildLimiter(
  env.rateLimit.chatMax,
  'You have sent several messages in a short time. Please wait a moment before continuing.'
);

export const leadLimiter = buildLimiter(
  env.rateLimit.leadMax,
  'Too many inquiry submissions from this connection. Please try again later.'
);

export const adminLimiter = buildLimiter(
  env.rateLimit.adminMax,
  'Admin API rate limit reached. Please wait a moment and try again.'
);
