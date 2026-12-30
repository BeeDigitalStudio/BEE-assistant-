import { useCallback, useEffect, useState } from 'react';
import { clientEnv, getSupabaseBrowserClient } from '../config/env.js';

export function useAuth() {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(clientEnv.isSupabaseAuthConfigured);
  const [authError, setAuthError] = useState(null);

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setLoading(false);
      return undefined;
    }

    let active = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      setSession(data.session || null);
      setLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!active) return;
      setSession(nextSession || null);
    });

    return () => {
      active = false;
      listener?.subscription?.unsubscribe();
    };
  }, []);

  const signIn = useCallback(async (email, password) => {
    setAuthError(null);
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      const msg =
        'Supabase Auth is not configured yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in client/.env.';
      setAuthError(msg);
      return { ok: false, error: msg };
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error) {
      setAuthError(error.message);
      return { ok: false, error: error.message };
    }
    setSession(data.session);
    return { ok: true, session: data.session };
  }, []);

  const signOut = useCallback(async () => {
    const supabase = getSupabaseBrowserClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    setSession(null);
  }, []);

  return {
    session,
    user: session?.user || null,
    accessToken: session?.access_token || null,
    isAuthenticated: Boolean(session?.access_token),
    loading,
    authError,
    setAuthError,
    signIn,
    signOut,
    isConfigured: clientEnv.isSupabaseAuthConfigured,
  };
}
