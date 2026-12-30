import { AlertTriangle, CheckCircle } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import {
  fetchAdminConversationDetail,
  fetchAdminConversations,
  updateAdminConversation,
} from '../../api/adminApi.js';
import { extractApiError } from '../../api/client.js';
import { formatDateTime } from '../../utils/formatters.js';
import { Badge } from '../common/Badge.jsx';
import { Button } from '../common/Button.jsx';

export function ConversationsView({ token, onError, onSuccess, onCountChange }) {
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [escalatedOnly, setEscalatedOnly] = useState(false);
  const [selected, setSelected] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchAdminConversations(token, {
        escalated: escalatedOnly ? 'true' : undefined,
      });
      setConversations(data.items || []);
    } catch (err) {
      onError(extractApiError(err, 'Unable to load conversations.'));
    } finally {
      setLoading(false);
    }
  }, [token, escalatedOnly, onError]);

  useEffect(() => {
    load();
  }, [load]);

  const selectConversation = async (id) => {
    try {
      const detail = await fetchAdminConversationDetail(token, id);
      setSelected(detail);
    } catch (err) {
      onError(extractApiError(err, 'Unable to open conversation transcript.'));
    }
  };

  const resolveEscalation = async (conv) => {
    try {
      const { conversation } = await updateAdminConversation(token, conv.id, {
        status: 'closed',
        is_escalated: false,
      });
      setSelected((prev) => (prev ? { ...prev, conversation } : null));
      setConversations((prev) => prev.map((c) => (c.id === conversation.id ? conversation : c)));
      onSuccess('Conversation marked resolved.');
      onCountChange?.();
    } catch (err) {
      onError(extractApiError(err, 'Unable to update conversation status.'));
    }
  };

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_1.35fr]">
      <div className="space-y-3">
        <div className="flex items-center justify-between rounded-2xl border border-bee-borderSubtle bg-bee-surface px-4 py-3">
          <span className="text-xs font-medium text-bee-text">Show escalated only</span>
          <button
            type="button"
            onClick={() => setEscalatedOnly((v) => !v)}
            className={`relative h-6 w-11 rounded-full transition-colors focus-gold ${
              escalatedOnly ? 'bg-bee-gold' : 'bg-bee-bg border border-bee-borderSubtle'
            }`}
            aria-pressed={escalatedOnly}
            aria-label="Toggle escalated filter"
          >
            <span
              className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform ${
                escalatedOnly ? 'left-5' : 'left-0.5'
              }`}
            />
          </button>
        </div>

        <div className="max-h-[600px] space-y-2 overflow-y-auto pr-1">
          {loading ? (
            <p className="rounded-2xl border border-bee-borderSubtle bg-bee-surface p-6 text-center text-xs text-bee-muted">
              Loading conversations...
            </p>
          ) : conversations.length === 0 ? (
            <p className="rounded-2xl border border-bee-borderSubtle bg-bee-surface p-6 text-center text-xs text-bee-muted">
              No conversations found.
            </p>
          ) : (
            conversations.map((conv) => {
              const active = selected?.conversation?.id === conv.id;
              return (
                <button
                  key={conv.id}
                  type="button"
                  onClick={() => selectConversation(conv.id)}
                  className={`w-full rounded-2xl border p-4 text-left transition-colors focus-gold ${
                    active
                      ? 'border-bee-gold/50 bg-bee-surfaceLight'
                      : 'border-bee-borderSubtle bg-bee-surface hover:border-bee-gold/30'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-xs font-semibold text-bee-text">
                      {conv.visitor_name || conv.visitor_email || 'Website Visitor'}
                    </span>
                    <Badge tone={conv.is_escalated ? 'gold' : conv.status === 'closed' ? 'muted' : 'green'}>
                      {conv.is_escalated ? 'Escalated' : conv.status}
                    </Badge>
                  </div>
                  <p className="mt-1.5 line-clamp-2 text-[11.5px] text-bee-muted">
                    {conv.summary || conv.escalation_reason || conv.detected_intent || 'Active session'}
                  </p>
                  <p className="mt-2 text-[10.5px] text-bee-muted/75">
                    {formatDateTime(conv.last_message_at)}
                  </p>
                </button>
              );
            })
          )}
        </div>
      </div>

      <div className="flex min-h-[420px] flex-col rounded-2xl border border-bee-borderSubtle bg-bee-surface p-5">
        {!selected ? (
          <div className="flex flex-1 items-center justify-center text-xs text-bee-muted">
            Select a conversation to inspect its summary and transcript.
          </div>
        ) : (
          <>
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-bee-borderSubtle pb-4">
              <div>
                <h3 className="font-display text-xl font-semibold text-bee-text">
                  {selected.conversation.visitor_name || 'Website Visitor'}
                </h3>
                <p className="text-[11px] text-bee-muted">
                  {selected.conversation.visitor_email || 'No email provided'} • Intent:{' '}
                  {selected.conversation.detected_intent || '—'}
                </p>
              </div>
              {selected.conversation.is_escalated && (
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => resolveEscalation(selected.conversation)}
                >
                  <CheckCircle className="h-3.5 w-3.5 text-bee-gold" />
                  Mark resolved
                </Button>
              )}
            </div>

            {selected.conversation.is_escalated && (
              <div className="mt-3 flex items-start gap-2 rounded-xl border border-bee-gold/30 bg-bee-gold/10 px-3 py-2 text-xs text-bee-gold">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  {selected.conversation.escalation_reason || 'Flagged for human handover.'}
                </span>
              </div>
            )}

            <div className="mt-4 flex-1 space-y-2.5 overflow-y-auto pr-1" style={{ maxHeight: 460 }}>
              {(selected.messages || []).map((msg) => (
                <div
                  key={msg.id}
                  className={`rounded-xl border px-3.5 py-2.5 text-xs leading-relaxed ${
                    msg.role === 'user'
                      ? 'ml-8 border-bee-green/45 bg-bee-green/25 text-bee-text'
                      : 'mr-8 border-bee-borderSubtle bg-bee-bg/80 text-bee-text'
                  }`}
                >
                  <p className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-bee-muted">
                    {msg.role === 'user' ? 'Visitor' : 'BEE Assistant'} • {formatDateTime(msg.created_at)}
                  </p>
                  <p className="whitespace-pre-wrap">{msg.content}</p>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
