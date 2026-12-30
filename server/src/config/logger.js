import { env } from './env.js';

const REDACTED_KEYS = new Set([
  'password',
  'authorization',
  'x-chat-token',
  'apikey',
  'api_key',
  'openai_api_key',
  'supabase_service_role_key',
  'sessiontoken',
  'token',
  'secret',
  'cookie',
]);

function redact(value, depth = 0) {
  if (depth > 4) return '[TRUNCATED]';
  if (value === null || value === undefined) return value;
  if (Array.isArray(value)) return value.map((item) => redact(item, depth + 1));
  if (typeof value === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(value)) {
      if (REDACTED_KEYS.has(k.toLowerCase())) {
        out[k] = '[REDACTED]';
      } else {
        out[k] = redact(v, depth + 1);
      }
    }
    return out;
  }
  return value;
}

function emit(level, message, meta = {}) {
  if (env.isTest && level === 'info') return;
  const entry = {
    ts: new Date().toISOString(),
    level,
    msg: message,
    ...redact(meta),
  };
  const line = JSON.stringify(entry);
  if (level === 'error') {
    console.error(line);
  } else if (level === 'warn') {
    console.warn(line);
  } else {
    console.log(line);
  }
}

export const logger = {
  info: (msg, meta) => emit('info', msg, meta),
  warn: (msg, meta) => emit('warn', msg, meta),
  error: (msg, meta) => emit('error', msg, meta),
};
