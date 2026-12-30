import { forbidden, unauthorized } from '../utils/ApiError.js';
import { verifySessionToken } from '../utils/sessionToken.js';

/**
 * Verifies that the visitor holds the HMAC-signed session token issued for
 * the requested conversation UUID (prevents cross-session read/write IDOR).
 */
export function requireVisitorSession(idExtractor) {
  return (req, _res, next) => {
    const token = req.headers['x-chat-token'];
    if (!token || typeof token !== 'string') {
      return next(unauthorized('Valid chat session token required.'));
    }

    const sessionId = idExtractor(req);
    if (!sessionId || !verifySessionToken(token, sessionId)) {
      return next(forbidden('Chat session token does not match this conversation.'));
    }

    return next();
  };
}
