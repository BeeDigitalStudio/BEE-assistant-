import { env } from '../config/env.js';
import { logger } from '../config/logger.js';

/**
 * Notification integration point for new leads and human escalations.
 * Dispatches JSON payloads to NOTIFICATION_WEBHOOK_URL when configured.
 * Gracefully logs a structured notice otherwise (never throws to callers).
 */
export async function sendNotification(eventType, payload = {}) {
  if (!env.notificationWebhookUrl) {
    logger.info('Notification event queued (no webhook configured)', {
      eventType,
      referenceId: payload.id || payload.conversationId,
    });
    return { delivered: false, reason: 'webhook_not_configured' };
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const response = await fetch(env.notificationWebhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        source: 'bee-assistant',
        event: eventType,
        timestamp: new Date().toISOString(),
        data: payload,
      }),
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (!response.ok) {
      logger.warn('Notification webhook responded with non-2xx status', {
        eventType,
        status: response.status,
      });
      return { delivered: false, reason: `http_${response.status}` };
    }
    return { delivered: true };
  } catch (err) {
    logger.warn('Notification webhook dispatch failed', {
      eventType,
      error: err.message,
    });
    return { delivered: false, reason: 'dispatch_error' };
  }
}
