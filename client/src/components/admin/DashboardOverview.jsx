import {
  AlertTriangle,
  ArrowUpRight,
  Award,
  Inbox,
  TrendingUp,
  Users,
} from 'lucide-react';
import { formatDateTime, getClassificationTone } from '../../utils/formatters.js';
import { Badge } from '../common/Badge.jsx';

export function DashboardOverview({ analytics, onOpenLeads, onOpenConversations }) {
  const s = analytics?.summary || {};
  const recentConversations = analytics?.recentConversations || [];
  const recentLeads = analytics?.recentLeads || [];
  const serviceBreakdown = Object.entries(analytics?.serviceBreakdown || {});
  const classification = analytics?.classificationBreakdown || {};

  const kpis = [
    { label: 'Total Leads', value: s.totalLeads ?? 0, icon: Users, accent: 'text-bee-text' },
    { label: 'New Inquiries', value: s.newInquiries ?? 0, icon: Inbox, accent: 'text-bee-gold' },
    {
      label: 'High-Priority Leads',
      value: s.highPriorityLeads ?? 0,
      icon: Award,
      accent: 'text-bee-gold',
    },
    {
      label: 'Qualified & Beyond',
      value: s.qualifiedLeads ?? 0,
      icon: TrendingUp,
      accent: 'text-[#A7D3B5]',
    },
    {
      label: 'Chat → Lead Rate',
      value: `${s.conversationToLeadRate ?? 0}%`,
      icon: ArrowUpRight,
      accent: 'text-bee-text',
    },
    {
      label: 'Escalated Chats',
      value: s.escalatedConversations ?? 0,
      icon: AlertTriangle,
      accent: s.escalatedConversations > 0 ? 'text-bee-gold' : 'text-bee-muted',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="rounded-2xl border border-bee-borderSubtle bg-bee-surface p-5"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-bee-muted">{kpi.label}</p>
                <Icon className={`h-4 w-4 ${kpi.accent}`} />
              </div>
              <p className={`mt-3 font-display text-4xl font-semibold ${kpi.accent}`}>
                {kpi.value}
              </p>
            </div>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Classification & service breakdown */}
        <div className="rounded-2xl border border-bee-borderSubtle bg-bee-surface p-6">
          <h3 className="font-display text-xl font-semibold text-bee-text">
            Lead Qualification Breakdown
          </h3>
          <p className="mt-1 text-xs text-bee-muted">
            Average score: <strong className="text-bee-gold">{s.avgScore ?? 0}/100</strong> • Win
            rate: <strong className="text-bee-text">{s.winRate ?? 0}%</strong>
          </p>

          <div className="mt-5 space-y-3">
            {[
              { label: 'High-priority lead (70–100)', count: classification['High-priority lead'] || 0, color: 'bg-bee-gold' },
              { label: 'Potential lead (40–69)', count: classification['Potential lead'] || 0, color: 'bg-bee-greenLight' },
              { label: 'Early-stage inquiry (0–39)', count: classification['Early-stage inquiry'] || 0, color: 'bg-bee-muted/50' },
            ].map((row) => {
              const pct = s.totalLeads ? Math.round((row.count / s.totalLeads) * 100) : 0;
              return (
                <div key={row.label}>
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className="text-bee-text">{row.label}</span>
                    <span className="text-bee-muted">
                      {row.count} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-bee-bg">
                    <div
                      className={`h-full rounded-full ${row.color} transition-all duration-300`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {serviceBreakdown.length > 0 && (
            <div className="mt-6 border-t border-bee-borderSubtle pt-4">
              <p className="mb-2.5 text-xs font-medium text-bee-muted">Demand by Service</p>
              <div className="flex flex-wrap gap-2">
                {serviceBreakdown.map(([service, count]) => (
                  <Badge key={service} tone="muted">
                    {service}: {count}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Recent leads */}
        <div className="rounded-2xl border border-bee-borderSubtle bg-bee-surface p-6">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-xl font-semibold text-bee-text">
              Recent Leads
            </h3>
            <button
              type="button"
              onClick={onOpenLeads}
              className="text-xs font-medium text-bee-gold hover:underline focus-gold"
            >
              View all
            </button>
          </div>

          {recentLeads.length === 0 ? (
            <p className="mt-6 text-xs text-bee-muted">
              No leads yet. Submitted inquiries and qualified chat sessions will appear here.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-bee-borderSubtle">
              {recentLeads.map((lead) => (
                <li key={lead.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-bee-text">
                      {lead.business_name || lead.full_name || lead.email || 'Anonymous inquiry'}
                    </p>
                    <p className="truncate text-xs text-bee-muted">
                      {lead.required_service || 'General inquiry'} • {formatDateTime(lead.created_at)}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <Badge tone={getClassificationTone(lead.lead_classification)}>
                      {lead.lead_score} pts
                    </Badge>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Recent conversations */}
      <div className="rounded-2xl border border-bee-borderSubtle bg-bee-surface p-6">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-xl font-semibold text-bee-text">
            Recent Conversations
          </h3>
          <button
            type="button"
            onClick={onOpenConversations}
            className="text-xs font-medium text-bee-gold hover:underline focus-gold"
          >
            Browse all
          </button>
        </div>

        {recentConversations.length === 0 ? (
          <p className="mt-5 text-xs text-bee-muted">
            No conversations recorded yet.
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-bee-borderSubtle text-bee-muted">
                  <th className="pb-2.5 pr-4 font-medium">Summary</th>
                  <th className="pb-2.5 pr-4 font-medium">Status</th>
                  <th className="pb-2.5 font-medium">Last Activity</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-bee-borderSubtle">
                {recentConversations.map((conv) => (
                  <tr key={conv.id}>
                    <td className="max-w-md truncate py-3 pr-4 text-bee-text">
                      {conv.summary || conv.detected_intent || 'New conversation'}
                    </td>
                    <td className="py-3 pr-4">
                      <Badge tone={conv.is_escalated ? 'gold' : 'green'}>
                        {conv.is_escalated ? 'Escalated' : conv.status}
                      </Badge>
                    </td>
                    <td className="py-3 text-bee-muted">{formatDateTime(conv.last_message_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
