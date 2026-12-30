import express from 'express';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { generalLimiter } from './middleware/rateLimiter.js';
import { requestLogger } from './middleware/requestLogger.js';
import { corsMiddleware, securityHeadersMiddleware } from './middleware/securityHeaders.js';
import apiRoutes from './routes/index.js';

export function createApp() {
  const app = express();

  // Required for accurate client IP rate limiting behind Render/Vercel proxies
  app.set('trust proxy', 1);

  app.use(securityHeadersMiddleware());
  app.use(corsMiddleware());
  app.use(express.json({ limit: '64kb' }));
  app.use(express.urlencoded({ extended: false, limit: '32kb' }));
  app.use(requestLogger);
  app.use('/api', generalLimiter, apiRoutes);

  app.get('/', (_req, res) => {
    res.json({
      name: 'BEE Assistant API',
      studio: 'BEE Digital Studio',
      health: '/api/health',
    });
  });

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
