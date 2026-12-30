import { AlertCircle, ArrowLeft, Lock } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { BeeLogo } from '../common/BeeLogo.jsx';
import { Button } from '../common/Button.jsx';

export function AdminLogin({ isConfigured, authError, onSignIn }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) return;
    setSubmitting(true);
    await onSignIn(email, password);
    setSubmitting(false);
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-bee-bg px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-bee-border bg-bee-surface p-8 shadow-luxury">
        <div className="mb-6 flex flex-col items-center text-center">
          <BeeLogo className="h-12 w-12" />
          <h1 className="mt-4 font-display text-3xl font-semibold text-bee-text">
            Admin Dashboard
          </h1>
          <p className="mt-1 text-xs text-bee-muted">
            BEE Digital Studio — Authorized Personnel Only
          </p>
        </div>

        {!isConfigured && (
          <div className="mb-5 rounded-xl border border-bee-gold/30 bg-bee-gold/10 p-3.5 text-xs leading-relaxed text-bee-text">
            <p className="font-semibold text-bee-gold">Supabase Auth setup required</p>
            <p className="mt-1 text-bee-muted">
              Add <code className="text-bee-text">VITE_SUPABASE_URL</code> and{' '}
              <code className="text-bee-text">VITE_SUPABASE_ANON_KEY</code> to{' '}
              <code className="text-bee-text">client/.env</code>, and configure{' '}
              <code className="text-bee-text">app_metadata.role = &quot;admin&quot;</code> on
              your administrator account in Supabase.
            </p>
          </div>
        )}

        {authError && (
          <div
            role="alert"
            className="mb-4 flex items-start gap-2 rounded-xl border border-red-400/30 bg-red-500/10 p-3 text-xs text-red-200"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{authError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-bee-muted">
              Administrator Email
            </label>
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@beedigitalstudio.com"
              className="w-full rounded-xl border border-bee-borderSubtle bg-bee-bg px-3.5 py-2.5 text-sm text-bee-text placeholder:text-bee-muted/50 focus:border-bee-gold/60 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-bee-muted">
              Password
            </label>
            <input
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="w-full rounded-xl border border-bee-borderSubtle bg-bee-bg px-3.5 py-2.5 text-sm text-bee-text placeholder:text-bee-muted/50 focus:border-bee-gold/60 focus:outline-none"
            />
          </div>

          <Button
            type="submit"
            disabled={submitting || !isConfigured}
            className="w-full"
            size="lg"
          >
            <Lock className="h-4 w-4" />
            {submitting ? 'Signing in...' : 'Sign in securely'}
          </Button>
        </form>

        <div className="mt-6 text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs text-bee-muted transition-colors hover:text-bee-gold"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Return to BEE Digital Studio
          </Link>
        </div>
      </div>
    </div>
  );
}
