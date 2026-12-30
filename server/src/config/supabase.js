import { createClient } from '@supabase/supabase-js';
import { env } from './env.js';

let serviceClient = null;
let authClient = null;

/**
 * Privileged Supabase client using the service role key.
 * Strictly server-side only. Never send or expose to client code.
 */
export function getSupabaseAdminClient() {
  if (!env.isSupabaseConfigured) return null;
  if (!serviceClient) {
    serviceClient = createClient(env.supabaseUrl, env.supabaseServiceRoleKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    });
  }
  return serviceClient;
}

/**
 * Anon/auth client used to validate incoming admin JWTs.
 * Falls back to serviceClient.auth.getUser(token) if anon key is omitted.
 */
export function getSupabaseAuthClient() {
  if (!env.supabaseUrl) return null;
  const key = env.supabaseAnonKey || env.supabaseServiceRoleKey;
  if (!key) return null;
  if (!authClient) {
    authClient = createClient(env.supabaseUrl, key, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    });
  }
  return authClient;
}
