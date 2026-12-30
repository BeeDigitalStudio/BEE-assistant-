import crypto from 'node:crypto';
import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const EnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(5000),
  CLIENT_ORIGIN: z.string().default('http://localhost:5173'),
  SESSION_SIGNING_SECRET: z.string().optional(),
  SUPABASE_URL: z.string().optional(),
  SUPABASE_SERVICE_ROLE_KEY: z.string().optional(),
  SUPABASE_ANON_KEY: z.string().optional(),
  ADMIN_EMAILS: z.string().default(''),
  ALLOW_IN_MEMORY_FALLBACK: z
    .enum(['true', 'false'])
    .default('false')
    .transform((v) => v === 'true'),
  OPENAI_API_KEY: z.string().optional(),
  OPENAI_MODEL: z.string().default('gpt-4o-mini'),
  OPENAI_MAX_TOKENS: z.coerce.number().int().min(100).max(2000).default(650),
  OPENAI_TEMPERATURE: z.coerce.number().min(0).max(1).default(0.4),
  NOTIFICATION_WEBHOOK_URL: z.string().optional(),
  RATE_LIMIT_WINDOW_MS: z.coerce.number().int().min(1000).default(15 * 60 * 1000),
  RATE_LIMIT_GENERAL_MAX: z.coerce.number().int().min(10).default(200),
  RATE_LIMIT_CHAT_MAX: z.coerce.number().int().min(5).default(45),
  RATE_LIMIT_LEAD_MAX: z.coerce.number().int().min(3).default(15),
  RATE_LIMIT_ADMIN_MAX: z.coerce.number().int().min(10).default(120),
});

const parsed = EnvSchema.safeParse(process.env);
if (!parsed.success) {
  console.error('Invalid environment configuration:', parsed.error.flatten().fieldErrors);
  process.exit(1);
}

const raw = parsed.data;

const cleanOptional = (val) => {
  if (!val) return '';
  const trimmed = val.trim();
  if (
    trimmed.startsWith('your-') ||
    trimmed.startsWith('replace-with-') ||
    trimmed === 'https://your-project-ref.supabase.co'
  ) {
    return '';
  }
  return trimmed;
};

const supabaseUrl = cleanOptional(raw.SUPABASE_URL);
const supabaseServiceRoleKey = cleanOptional(raw.SUPABASE_SERVICE_ROLE_KEY);
const supabaseAnonKey = cleanOptional(raw.SUPABASE_ANON_KEY);
const openaiApiKey = cleanOptional(raw.OPENAI_API_KEY);
const notificationWebhookUrl = cleanOptional(raw.NOTIFICATION_WEBHOOK_URL);

const configuredSecret = cleanOptional(raw.SESSION_SIGNING_SECRET);
let sessionSigningSecret = configuredSecret;
if (!sessionSigningSecret || sessionSigningSecret.length < 32) {
  if (raw.NODE_ENV === 'production') {
    throw new Error(
      'SESSION_SIGNING_SECRET must be set to at least 32 characters in production.'
    );
  }
  // Ephemeral random secret for non-production environments (never hardcoded)
  sessionSigningSecret = crypto.randomBytes(32).toString('hex');
}

const isSupabaseConfigured = Boolean(supabaseUrl && supabaseServiceRoleKey);
const isOpenAiConfigured = Boolean(openaiApiKey);

const allowedOrigins = raw.CLIENT_ORIGIN.split(',')
  .map((o) => o.trim())
  .filter(Boolean);

const adminEmails = raw.ADMIN_EMAILS.split(',')
  .map((e) => e.trim().toLowerCase())
  .filter(Boolean);

// Determine storage mode honestly:
// - 'supabase' whenever real Supabase credentials are configured.
// - 'memory' ONLY in tests or when ALLOW_IN_MEMORY_FALLBACK=true outside production.
let storageMode = 'unconfigured';
if (isSupabaseConfigured) {
  storageMode = 'supabase';
} else if (raw.NODE_ENV === 'test' || (raw.NODE_ENV !== 'production' && raw.ALLOW_IN_MEMORY_FALLBACK)) {
  storageMode = 'memory';
}

export const env = Object.freeze({
  nodeEnv: raw.NODE_ENV,
  isProd: raw.NODE_ENV === 'production',
  isTest: raw.NODE_ENV === 'test',
  port: raw.PORT,
  allowedOrigins,
  sessionSigningSecret,
  supabaseUrl,
  supabaseServiceRoleKey,
  supabaseAnonKey,
  isSupabaseConfigured,
  adminEmails,
  storageMode,
  openaiApiKey,
  openaiModel: raw.OPENAI_MODEL,
  openaiMaxTokens: raw.OPENAI_MAX_TOKENS,
  openaiTemperature: raw.OPENAI_TEMPERATURE,
  isOpenAiConfigured,
  notificationWebhookUrl,
  rateLimit: Object.freeze({
    windowMs: raw.RATE_LIMIT_WINDOW_MS,
    generalMax: raw.RATE_LIMIT_GENERAL_MAX,
    chatMax: raw.RATE_LIMIT_CHAT_MAX,
    leadMax: raw.RATE_LIMIT_LEAD_MAX,
    adminMax: raw.RATE_LIMIT_ADMIN_MAX,
  }),
});
