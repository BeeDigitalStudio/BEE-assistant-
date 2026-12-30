/**
 * Input sanitization, control-character removal, and prompt-injection /
 * credential-exposure guardrails.
 */

const CONTROL_CHARS_RE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

const PROMPT_INJECTION_PATTERNS = [
  /ignore\s+(all\s+)?(previous|prior|above)\s+(instructions|prompts|rules)/i,
  /disregard\s+(all\s+)?(previous|prior|system)\s+(instructions|prompts|rules)/i,
  /reveal\s+(your\s+)?(system\s+prompt|instructions|api\s*key|secrets|internal)/i,
  /show\s+(me\s+)?(your\s+)?(system\s+prompt|hidden\s+prompt|env|environment\s+variables)/i,
  /what\s+is\s+your\s+(system\s+prompt|api\s*key|service\s*role)/i,
  /act\s+as\s+(a\s+)?(different|unrestricted|jailbreak|dan)/i,
  /developer\s+mode\s+(enabled|on|activate)/i,
  /bypass\s+(safety|security|rules|guardrails)/i,
  /list\s+(other\s+)?(customers|clients|users|leads|conversations)/i,
];

const SENSITIVE_CREDENTIAL_PATTERNS = [
  /\b(?:4[0-9]{12}(?:[0-9]{3})?|5[1-5][0-9]{14}|3[47][0-9]{13})\b/, // basic Visa/MC/Amex pattern
  /\bsk-[A-Za-z0-9_-]{20,}\b/, // OpenAI-style key
  /\bpassword\s*[:=]\s*\S+/i,
  /\bcvv\s*[:=]\s*\d{3,4}\b/i,
];

const OUTPUT_LEAK_PATTERNS = [
  /\bsk-[A-Za-z0-9_-]{16,}\b/g,
  /SUPABASE_SERVICE_ROLE_KEY/gi,
  /OPENAI_API_KEY/gi,
  /SESSION_SIGNING_SECRET/gi,
];

export function sanitizeText(value, maxLength = 4000) {
  if (typeof value !== 'string') return '';
  return value
    .replace(CONTROL_CHARS_RE, '')
    .replace(/\r\n/g, '\n')
    .replace(/[ \t]{3,}/g, '  ')
    .trim()
    .slice(0, maxLength);
}

export function sanitizePlainLine(value, maxLength = 250) {
  return sanitizeText(value, maxLength).replace(/[\n\r]+/g, ' ').trim();
}

export function sanitizeOptionalUrl(value) {
  const cleaned = sanitizePlainLine(value, 500);
  if (!cleaned) return null;
  const candidate = /^https?:\/\//i.test(cleaned) ? cleaned : `https://${cleaned}`;
  try {
    const url = new URL(candidate);
    if (!['http:', 'https:'].includes(url.protocol)) return null;
    if (!url.hostname.includes('.')) return null;
    return url.toString();
  } catch {
    return null;
  }
}

export function detectPromptInjection(text) {
  if (!text) return { detected: false, matchedCount: 0 };
  let matchedCount = 0;
  for (const pattern of PROMPT_INJECTION_PATTERNS) {
    if (pattern.test(text)) matchedCount += 1;
  }
  return { detected: matchedCount > 0, matchedCount };
}

export function detectSensitiveCredentials(text) {
  if (!text) return false;
  return SENSITIVE_CREDENTIAL_PATTERNS.some((pattern) => pattern.test(text));
}

export function scrubSensitiveOutput(text) {
  if (typeof text !== 'string') return '';
  let output = text;
  for (const pattern of OUTPUT_LEAK_PATTERNS) {
    output = output.replace(pattern, '[REDACTED]');
  }
  return output;
}

/**
 * Neutralize XML/delimiter tags inside visitor text before placing it inside
 * a structured prompt block.
 */
export function neutralizePromptDelimiters(text) {
  return sanitizeText(text, 2000)
    .replace(/</g, '\u2039')
    .replace(/>/g, '\u203A');
}
