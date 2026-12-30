import { env } from '../config/env.js';

export function getHealth(_req, res) {
  res.json({
    status: 'ok',
    service: 'bee-assistant-api',
    timestamp: new Date().toISOString(),
    integrations: {
      storage: env.storageMode,
      supabase: env.isSupabaseConfigured ? 'configured' : 'not_configured',
      openai: env.isOpenAiConfigured ? 'configured' : 'not_configured',
      notifications: env.notificationWebhookUrl ? 'configured' : 'not_configured',
    },
  });
}
