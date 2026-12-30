import { CheckCircle2, Circle, ExternalLink, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { BRAND } from '../../config/brand.js';
import { formatDateTime, getClassificationTone } from '../../utils/formatters.js';
import { Badge } from '../common/Badge.jsx';
import { Button } from '../common/Button.jsx';

export function LeadDetailModal({ detail, isSaving, onSave, onClose }) {
  const lead = detail?.lead;
  const conversation = detail?.conversation;
  const messages = detail?.messages || [];

  const [status, setStatus] = useState(lead?.status || 'New');
  const [notes, setNotes] = useState(lead?.internal_notes || '');

  useEffect(() => {
    if (lead) {
      setStatus(lead.status);
      setNotes(lead.internal_notes || '');
    }
  }, [lead]);

  if (!lead) return null;

  const breakdown = Array.isArray(lead.score_breakdown) ? lead.score_breakdown : [];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Lead details"
    >
      <div className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-bee-border bg-bee-bg shadow-luxury">
        <div className="flex items-start justify-between border-b border-bee-borderSubtle bg-bee-surface px-6 py-4">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="font-display text-2xl font-semibold text-bee-text">
                {lead.business_name || lead.full_name || 'Project Inquiry'}
              </h2>
              <Badge tone={getClassificationTone(lead.lead_classification)}>
                {lead.lead_classification} • {lead.lead_score}/100
              </Badge>
            </div>
            <p className="mt-1 text-xs text-bee-muted">
              Submitted {formatDateTime(lead.created_at)} • Source: {lead.source}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close lead details"
            className="rounded-lg p-1.5 text-bee-muted hover:bg-white/5 hover:text-bee-text focus-gold"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="grid flex-1 gap-6 overflow-y-auto p-6 lg:grid-cols-[1.2fr_1fr]">
          <div className="space-y-6">
            {/* Lead info */}
            <section className="rounded-xl border border-bee-borderSubtle bg-bee-surface/70 p-4">
              <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-bee-gold">
                Lead Profile
              </h3>
              <dl className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
                {[
                  ['Full Name', lead.full_name],
                  ['Business Name', lead.business_name],
                  ['Email', lead.email],
                  ['Industry', lead.business_industry],
                  ['Required Service', lead.required_service],
                  ['Budget Range', lead.budget_range],
                  ['Timeline', lead.project_timeline],
                ].map(([label, val]) => (
                  <div key={label}>
                    <dt className="text-bee-muted">{label}</dt>
                    <dd className="mt-0.5 font-medium text-bee-text">{val || '—'}</dd>
                  </div>
                ))}
                <div>
                  <dt className="text-bee-muted">Existing Website</dt>
                  <dd className="mt-0.5 font-medium text-bee-text">
                    {lead.existing_website ? (
                      <a
                        href={lead.existing_website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-bee-gold hover:underline"
                      >
                        Visit site
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    ) : (
                      '—'
                    )}
                  </dd>
                </div>
              </dl>

              {lead.project_description && (
                <div className="mt-4 border-t border-bee-borderSubtle pt-3">
                  <p className="text-xs text-bee-muted">Project Description</p>
                  <p className="mt-1 whitespace-pre-wrap text-xs leading-relaxed text-bee-text">
                    {lead.project_description}
                  </p>
                </div>
              )}
            </section>

            {/* Score explanation */}
            <section className="rounded-xl border border-bee-borderSubtle bg-bee-surface/70 p-4">
              <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-bee-gold">
                Qualification Score Explanation ({lead.lead_score}/100)
              </h3>
              {breakdown.length === 0 ? (
                <p className="text-xs text-bee-muted">No scoring breakdown recorded.</p>
              ) : (
                <ul className="space-y-2.5 text-xs">
                  {breakdown.map((item) => (
                    <li key={item.key} className="flex items-start gap-2.5">
                      {item.points > 0 ? (
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-bee-gold" />
                      ) : (
                        <Circle className="mt-0.5 h-4 w-4 shrink-0 text-bee-muted/40" />
                      )}
                      <div className="flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-medium text-bee-text">{item.label}</span>
                          <span className="text-bee-gold">
                            {item.points}/{item.maxPoints}
                          </span>
                        </div>
                        <p className="text-[11px] text-bee-muted">{item.reason}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            {/* Status & notes */}
            <section className="rounded-xl border border-bee-borderSubtle bg-bee-surface/70 p-4">
              <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-bee-gold">
                Pipeline Management
              </h3>
              <div className="space-y-3">
                <div>
                  <label className="mb-1 block text-xs text-bee-muted">Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="w-full rounded-lg border border-bee-borderSubtle bg-bee-bg px-3 py-2 text-xs text-bee-text focus:border-bee-gold/60 focus:outline-none"
                  >
                    {BRAND.leadStatuses.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs text-bee-muted">Internal Notes</label>
                  <textarea
                    rows={4}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Add discovery notes, proposal context, or next follow-up date..."
                    className="w-full rounded-lg border border-bee-borderSubtle bg-bee-bg px-3 py-2 text-xs text-bee-text placeholder:text-bee-muted/50 focus:border-bee-gold/60 focus:outline-none"
                  />
                </div>
                <Button
                  size="sm"
                  disabled={isSaving}
                  onClick={() => onSave(lead.id, { status, internal_notes: notes })}
                >
                  {isSaving ? 'Saving...' : 'Save changes'}
                </Button>
              </div>
            </section>
          </div>

          {/* Linked conversation transcript */}
          <div className="flex flex-col rounded-xl border border-bee-borderSubtle bg-bee-surface/70 p-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-bee-gold">
              Conversation Summary &amp; Transcript
            </h3>
            {conversation?.summary && (
              <p className="mt-2 rounded-lg border border-bee-borderSubtle bg-bee-bg/70 p-3 text-xs leading-relaxed text-bee-text">
                {conversation.summary}
              </p>
            )}
            <div className="mt-3 flex-1 space-y-2.5 overflow-y-auto pr-1" style={{ maxHeight: 420 }}>
              {messages.length === 0 ? (
                <p className="text-xs text-bee-muted">
                  No chat transcript linked to this lead.
                </p>
              ) : (
                messages.map((m) => (
                  <div
                    key={m.id}
                    className={`rounded-xl border px-3 py-2 text-xs leading-relaxed ${
                      m.role === 'user'
                        ? 'ml-6 border-bee-green/40 bg-bee-green/25 text-bee-text'
                        : 'mr-6 border-bee-borderSubtle bg-bee-bg/80 text-bee-text'
                    }`}
                  >
                    <p className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-bee-muted">
                      {m.role === 'user' ? 'Visitor' : 'BEE Assistant'} • {formatDateTime(m.created_at)}
                    </p>
                    <p className="whitespace-pre-wrap">{m.content}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
