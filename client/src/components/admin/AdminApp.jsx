import { AlertCircle, CheckCircle2, RefreshCw } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { fetchAdminAnalytics } from '../../api/adminApi.js';
import { fetchHealth } from '../../api/chatApi.js';
import { extractApiError } from '../../api/client.js';
import { useAuth } from '../../hooks/useAuth.js';
import { Badge } from '../common/Badge.jsx';
import { AdminLogin } from './AdminLogin.jsx';
import { AdminSidebar } from './AdminSidebar.jsx';
import { ConversationsView } from './ConversationsView.jsx';
import { DashboardOverview } from './DashboardOverview.jsx';
import { KnowledgeView } from './KnowledgeView.jsx';
import { LeadsView } from './LeadsView.jsx';
import { SettingsView } from './SettingsView.jsx';

const TAB_TITLES = {
  overview: 'Dashboard Overview',
  leads: 'Lead Management',
  conversations: 'Conversations & Escalations',
  knowledge: 'Knowledge Base',
  settings: 'Assistant Settings',
};

export function AdminApp() {
  const { user, accessToken, isAuthenticated, loading, authError, signIn, signOut, isConfigured } =
    useAuth();

  const [activeTab, setActiveTab] = useState('overview');
  const [analytics, setAnalytics] = useState(null);
  const [health, setHealth] = useState(null);
  const [banner, setBanner] = useState(null);

  const showError = useCallback((message) => {
    setBanner({ type: 'error', message });
  }, []);

  const showSuccess = useCallback((message) => {
    setBanner({ type: 'success', message });
    setTimeout(() => {
      setBanner((prev) => (prev?.message === message ? null : prev));
    }, 3500);
  }, []);

  const loadAnalytics = useCallback(async () => {
    if (!accessToken) return;
    try {
      const [stats, healthData] = await Promise.all([
        fetchAdminAnalytics(accessToken),
        fetchHealth().catch(() => null),
      ]);
      setAnalytics(stats);
      if (healthData) setHealth(healthData);
    } catch (err) {
      showError(extractApiError(err, 'Unable to load dashboard analytics.'));
    }
  }, [accessToken, showError]);

  useEffect(() => {
    if (isAuthenticated) {
      loadAnalytics();
    }
  }, [isAuthenticated, loadAnalytics]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-bee-bg text-sm text-bee-muted">
        Checking administrator session...
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <AdminLogin
        isConfigured={isConfigured}
        authError={authError}
        onSignIn={signIn}
      />
    );
  }

  const escalatedCount = analytics?.summary?.escalatedConversations || 0;

  return (
    <div className="flex min-h-screen flex-col bg-bee-bg text-bee-text lg:flex-row">
      <AdminSidebar
        activeTab={activeTab}
        onSelect={(tab) => {
          setActiveTab(tab);
          setBanner(null);
        }}
        userEmail={user?.email}
        escalatedCount={escalatedCount}
        onSignOut={signOut}
      />

      <main className="flex-1 overflow-y-auto px-5 py-6 sm:px-8">
        <div className="mx-auto max-w-6xl space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-bee-borderSubtle pb-4">
            <div>
              <h1 className="font-display text-3xl font-semibold text-bee-text">
                {TAB_TITLES[activeTab]}
              </h1>
              <div className="mt-1.5 flex flex-wrap items-center gap-2">
                {health?.integrations && (
                  <>
                    <Badge tone={health.integrations.openai === 'configured' ? 'green' : 'gold'}>
                      AI: {health.integrations.openai === 'configured' ? 'OpenAI Live' : 'Knowledge Fallback'}
                    </Badge>
                    <Badge tone={health.integrations.storage === 'supabase' ? 'green' : 'gold'}>
                      DB: {health.integrations.storage === 'supabase' ? 'Supabase PostgreSQL' : health.integrations.storage}
                    </Badge>
                  </>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={loadAnalytics}
              className="inline-flex items-center gap-1.5 rounded-xl border border-bee-borderSubtle bg-bee-surface px-3 py-2 text-xs text-bee-muted transition-colors hover:border-bee-gold/40 hover:text-bee-gold focus-gold"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Refresh
            </button>
          </div>

          {banner && (
            <div
              role="alert"
              className={`flex items-center gap-2.5 rounded-xl border px-4 py-3 text-xs ${
                banner.type === 'error'
                  ? 'border-red-400/30 bg-red-500/10 text-red-200'
                  : 'border-bee-green/50 bg-bee-green/20 text-[#A7D3B5]'
              }`}
            >
              {banner.type === 'error' ? (
                <AlertCircle className="h-4 w-4 shrink-0" />
              ) : (
                <CheckCircle2 className="h-4 w-4 shrink-0" />
              )}
              <span className="flex-1">{banner.message}</span>
            </div>
          )}

          {activeTab === 'overview' && (
            <DashboardOverview
              analytics={analytics}
              onOpenLeads={() => setActiveTab('leads')}
              onOpenConversations={() => setActiveTab('conversations')}
            />
          )}
          {activeTab === 'leads' && (
            <LeadsView token={accessToken} onError={showError} onSuccess={showSuccess} />
          )}
          {activeTab === 'conversations' && (
            <ConversationsView
              token={accessToken}
              onError={showError}
              onSuccess={showSuccess}
              onCountChange={loadAnalytics}
            />
          )}
          {activeTab === 'knowledge' && (
            <KnowledgeView token={accessToken} onError={showError} onSuccess={showSuccess} />
          )}
          {activeTab === 'settings' && (
            <SettingsView token={accessToken} onError={showError} onSuccess={showSuccess} />
          )}
        </div>
      </main>
    </div>
  );
}
