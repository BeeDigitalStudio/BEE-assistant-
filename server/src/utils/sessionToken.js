import crypto from 'node:crypto';
import { env } from '../config/env.js';

/**
 * Generates a deterministic HMAC-SHA256 visitor session token bound to a
 * specific conversation UUID so visitors cannot read other sessions.
 */
export function signSessionToken(conversationId) {
  const payload = `${conversationId}.v1`;
  const sig = crypto
    .createHmac('sha256', env.sessionSigningSecret)
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

export function verifySessionToken(token, expectedConversationId) {
  if (typeof token !== 'string' || typeof expectedConversationId !== 'string') {
    return false;
  }
  const parts = token.split('.');
  if (parts.length !== 3) return false;
  const [tokenConvId, version, providedSig] = parts;
  if (version !== 'v1' || tokenConvId !== expectedConversationId) {
    return false;
  }

  const expectedSig = crypto
    .createHmac('sha256', env.sessionSigningSecret)
    .update(`${tokenConvId}.${version}`)
    .digest('base64url');

  const a = Buffer.from(providedSig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}
