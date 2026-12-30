import { Search } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import {
  fetchAdminLeadDetail,
  fetchAdminLeads,
  updateAdminLead,
} from '../../api/adminApi.js';
import { extractApiError } from '../../api/client.js';
import { BRAND } from '../../config/brand.js';
import {
  formatDateTime,
  getClassificationTone,
  getStatusTone,
} from '../../utils/formatters.js';
import { Badge } from '../common/Badge.jsx';
import { LeadDetailModal } from './LeadDetailModal.jsx';

export function LeadsView({ token, onError, onSuccess }) {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [serviceFilter, setServiceFilter] = useState('');
  const [selectedDetail, setSelectedDetail] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchAdminLeads(token, {
        search: search || undefined,
        status: statusFilter || undefined,
        service: serviceFilter || undefined,
      });
      setLeads(data.items || []);
    } catch (err) {
      onError(extractApiError(err, 'Unable to load leads.'));
    } finally {
      setLoading(false);
    }
  }, [token, search, statusFilter, serviceFilter, onError]);

  useEffect(() => {
    const timer = setTimeout(load, 200);
    return () => clearTimeout(timer);
  }, [load]);

  const openLead = async (id) => {
    try {
      const detail = await fetchAdminLeadDetail(token, id);
      setSelectedDetail(detail);
    } catch (err) {
      onError(extractApiError(err, 'Unable to load lead details.'));
    }
  };

  const handleSaveLead = async (id, payload) => {
    setSaving(true);
    try {
      const { lead } = await updateAdminLead(token, id, payload);
      setSelectedDetail((prev) => (prev ? { ...prev, lead } : null));
      setLeads((prev) => prev.map((l) => (l.id === lead.id ? lead : l)));
      onSuccess('Lead updated.');
    } catch (err) {
      onError(extractApiError(err, 'Unable to update lead.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 rounded-2xl border border-bee-borderSubtle bg-bee-surface p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-bee-muted" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, business, email, or service..."
            className="w-full rounded-xl border border-bee-borderSubtle bg-bee-bg py-2 pl-9 pr-3 text-xs text-bee-text placeholder:text-bee-muted/60 focus:border-bee-gold/60 focus:outline-none"
          />
        </div>
        <select
          value={serviceFilter}
          onChange={(e) => setServiceFilter(e.target.value)}
          aria-label="Filter by service"
          className="rounded-xl border border-bee-borderSubtle bg-bee-bg px-3 py-2 text-xs text-bee-text focus:border-bee-gold/60 focus:outline-none"
        >
          <option value="">All services</option>
          {BRAND.services.map((s) => (
            <option key={s.title} value={s.title}>
              {s.title}
            </option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter by status"
          className="rounded-xl border border-bee-borderSubtle bg-bee-bg px-3 py-2 text-xs text-bee-text focus:border-bee-gold/60 focus:outline-none"
        >
          <option value="">All statuses</option>
          {BRAND.leadStatuses.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      <div className="overflow-hidden rounded-2xl border border-bee-borderSubtle bg-bee-surface">
        {loading ? (
          <p className="p-8 text-center text-xs text-bee-muted">Loading leads...</p>
        ) : leads.length === 0 ? (
          <p className="p-8 text-center text-xs text-bee-muted">
            No leads match the current filters.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-bee-borderSubtle bg-bee-bg/40 text-bee-muted">
                  <th className="px-5 py-3 font-medium">Business / Contact</th>
                  <th className="px-4 py-3 font-medium">Service</th>
                  <th className="px-4 py-3 font-medium">Score</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Received</th>
                  <th className="px-5 py-3 text-right font-medium">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-bee-borderSubtle">
                {leads.map((lead) => (
                  <tr
                    key={lead.id}
                    className="transition-colors hover:bg-white/[0.02]"
                  >
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-bee-text">
                        {lead.business_name || lead.full_name || 'Unnamed inquiry'}
                      </p>
                      <p className="text-[11px] text-bee-muted">
                        {lead.email || 'No email supplied yet'}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 text-bee-text">
                      {lead.required_service || '—'}
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge tone={getClassificationTone(lead.lead_classification)}>
                        {lead.lead_score} pts
                      </Badge>
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge tone={getStatusTone(lead.status)}>{lead.status}</Badge>
                    </td>
                    <td className="px-4 py-3.5 text-bee-muted">
                      {formatDateTime(lead.created_at)}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => openLead(lead.id)}
                        className="font-semibold text-bee-gold hover:text-bee-goldHover focus-gold"
                      >
                        View details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selectedDetail && (
        <LeadDetailModal
          detail={selectedDetail}
          isSaving={saving}
          onSave={handleSaveLead}
          onClose={() => setSelectedDetail(null)}
        />
      )}
    </div>
  );
}
