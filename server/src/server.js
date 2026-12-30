import { createApp } from './app.js';
import { env } from './config/env.js';
import { logger } from './config/logger.js';

const app = createApp();

const server = app.listen(env.port, () => {
  logger.info('BEE Assistant API server started', {
    port: env.port,
    nodeEnv: env.nodeEnv,
    storageMode: env.storageMode,
    openaiConfigured: env.isOpenAiConfigured,
    supabaseConfigured: env.isSupabaseConfigured,
  });

  if (!env.isSupabaseConfigured) {
    logger.warn(
      'Supabase is not configured. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in server/.env to enable persistent PostgreSQL storage and Admin Auth.'
    );
  }
  if (!env.isOpenAiConfigured) {
    logger.warn(
      'OpenAI is not configured. Set OPENAI_API_KEY in server/.env to enable GPT responses. Running with grounded knowledge-base fallback until configured.'
    );
  }
});

function shutdown(signal) {
  logger.info('Shutting down gracefully', { signal });
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(1), 10_000).unref();
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
