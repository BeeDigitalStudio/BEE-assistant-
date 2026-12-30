import { createClient } from '@supabase/supabase-js';

const rawApiBase = (import.meta.env.VITE_API_BASE_URL || '/api').trim().replace(/\/+$/, '');
const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL || '').trim();
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim();

const isPlaceholder = (val) =>
  !val ||
  val.startsWith('your-') ||
  val.includes('your-project-ref.supabase.co');

export const clientEnv = Object.freeze({
  apiBaseUrl: rawApiBase,
  supabaseUrl: isPlaceholder(supabaseUrl) ? '' : supabaseUrl,
  supabaseAnonKey: isPlaceholder(supabaseAnonKey) ? '' : supabaseAnonKey,
  isSupabaseAuthConfigured: !isPlaceholder(supabaseUrl) && !isPlaceholder(supabaseAnonKey),
});

let browserSupabase = null;

/**
 * Browser Supabase client using ONLY the public anon key for Admin Sign-In.
 * Never place service_role or OpenAI keys in the frontend.
 */
export function getSupabaseBrowserClient() {
  if (!clientEnv.isSupabaseAuthConfigured) return null;
  if (!browserSupabase) {
    browserSupabase = createClient(clientEnv.supabaseUrl, clientEnv.supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: false,
      },
    });
  }
  return browserSupabase;
}
