import { env } from '../config/env.js';
import { getSupabaseAuthClient } from '../config/supabase.js';
import { forbidden, serviceUnavailable, unauthorized } from '../utils/ApiError.js';

let customAdminVerifierForTests = null;

export function setAdminVerifierForTesting(verifierFn) {
  customAdminVerifierForTests = verifierFn;
}

function isAuthorizedAdminUser(user) {
  if (!user) return false;
  const appRole = user.app_metadata?.role;
  if (appRole === 'admin') return true;
  if (user.email && env.adminEmails.includes(user.email.toLowerCase())) {
    return true;
  }
  return false;
}

/**
 * Protects all /api/admin/* endpoints.
 * Verifies a real Supabase Auth Bearer JWT and confirms admin authorization
 * via server-controlled app_metadata.role === 'admin' or ADMIN_EMAILS allowlist.
 * Never trusts client-supplied role flags.
 */
export async function requireAdmin(req, _res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
      return next(unauthorized('Administrator authentication token required.'));
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      return next(unauthorized('Administrator authentication token required.'));
    }

    if (customAdminVerifierForTests) {
      const user = await customAdminVerifierForTests(token);
      if (!user) return next(unauthorized('Invalid or expired session token.'));
      if (!isAuthorizedAdminUser(user)) {
        return next(forbidden('Administrator access required.'));
      }
      req.adminUser = user;
      return next();
    }

    const authClient = getSupabaseAuthClient();
    if (!authClient) {
      return next(
        serviceUnavailable(
          'Admin authentication requires Supabase Auth configuration (SUPABASE_URL & SUPABASE_ANON_KEY or SUPABASE_SERVICE_ROLE_KEY).'
        )
      );
    }

    const { data, error } = await authClient.auth.getUser(token);
    if (error || !data?.user) {
      return next(unauthorized('Invalid or expired administrator session.'));
    }

    if (!isAuthorizedAdminUser(data.user)) {
      return next(forbidden('Your account is not authorized to access the admin dashboard.'));
    }

    req.adminUser = {
      id: data.user.id,
      email: data.user.email,
      role: 'admin',
    };
    return next();
  } catch (err) {
    return next(err);
  }
}
