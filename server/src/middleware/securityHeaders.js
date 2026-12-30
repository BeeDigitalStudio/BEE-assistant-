import cors from 'cors';
import helmet from 'helmet';
import { env } from '../config/env.js';

export function securityHeadersMiddleware() {
  return helmet({
    contentSecurityPolicy: false, // API-only server; CSP configured on frontend hosting (Vercel)
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    hsts: env.isProd ? { maxAge: 31536000, includeSubDomains: true } : false,
  });
}

export function corsMiddleware() {
  return cors({
    origin(origin, callback) {
      // Allow non-browser health checks / curl / Supertest requests without Origin header
      if (!origin) return callback(null, true);
      if (env.allowedOrigins.includes(origin) || env.allowedOrigins.includes('*')) {
        return callback(null, true);
      }
      if (!env.isProd && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin)) {
        return callback(null, true);
      }
      return callback(new Error('Origin not allowed by CORS policy.'));
    },
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Chat-Token'],
    credentials: true,
    maxAge: 600,
  });
}
