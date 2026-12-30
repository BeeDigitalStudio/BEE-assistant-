import { Pencil, Plus, Trash2, X } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import {
  createAdminKnowledge,
  deleteAdminKnowledge,
  fetchAdminKnowledge,
  updateAdminKnowledge,
} from '../../api/adminApi.js';
import { extractApiError } from '../../api/client.js';
import { Badge } from '../common/Badge.jsx';
import { Button } from '../common/Button.jsx';

const CATEGORIES = [
  'service',
  'faq',
  'business_info',
  'hosting',
  'process',
  'policy',
];

const EMPTY_FORM = {
  category: 'faq',
  title: '',
  content: '',
  keywordsText: '',
  is_active: true,
  sort_order: 50,
};

export function KnowledgeView({ token, onError, onSuccess }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchAdminKnowledge(token);
      setItems(data.items || []);
    } catch (err) {
      onError(extractApiError(err, 'Unable to load knowledge base.'));
    } finally {
      setLoading(false);
    }
  }, [token, onError]);

  useEffect(() => {
    load();
  }, [load]);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormOpen(true);
  };

  const openEdit = (item) => {
    setEditingId(item.id);
    setForm({
      category: item.category,
      title: item.title,
      content: item.content,
      keywordsText: (item.keywords || []).join(', '),
      is_active: Boolean(item.is_active),
      sort_order: item.sort_order ?? 50,
    });
    setFormOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      category: form.category,
      title: form.title.trim(),
      content: form.content.trim(),
      keywords: form.keywordsText
        .split(',')
        .map((k) => k.trim())
        .filter(Boolean),
      is_active: form.is_active,
      sort_order: Number(form.sort_order) || 50,
    };

    try {
      if (editingId) {
        const { item } = await updateAdminKnowledge(token, editingId, payload);
        setItems((prev) => prev.map((x) => (x.id === item.id ? item : x)));
        onSuccess('Knowledge entry updated.');
      } else {
        const { item } = await createAdminKnowledge(token, payload);
        setItems((prev) => [...prev, item]);
        onSuccess('Knowledge entry added.');
      }
      setFormOpen(false);
    } catch (err) {
      onError(extractApiError(err, 'Unable to save knowledge entry.'));
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (item) => {
    try {
      const { item: updated } = await updateAdminKnowledge(token, item.id, {
        is_active: !item.is_active,
      });
      setItems((prev) => prev.map((x) => (x.id === updated.id ? updated : x)));
      onSuccess(updated.is_active ? 'Entry enabled.' : 'Entry disabled.');
    } catch (err) {
      onError(extractApiError(err, 'Unable to toggle entry status.'));
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteAdminKnowledge(token, id);
      setItems((prev) => prev.filter((x) => x.id !== id));
      onSuccess('Knowledge entry removed.');
    } catch (err) {
      onError(extractApiError(err, 'Unable to delete entry.'));
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-bee-muted">
          Manage the approved facts, services, and FAQs BEE Assistant uses to respond accurately.
        </p>
        <Button size="sm" onClick={openCreate}>
          <Plus className="h-3.5 w-3.5" />
          Add entry
        </Button>
      </div>

      {formOpen && (
        <form
          onSubmit={handleSave}
          className="space-y-3 rounded-2xl border border-bee-gold/30 bg-bee-surface p-5"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-display text-xl font-semibold text-bee-text">
              {editingId ? 'Edit Knowledge Entry' : 'New Knowledge Entry'}
            </h3>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="rounded-lg p-1 text-bee-muted hover:text-bee-text"
              aria-label="Cancel editing"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs text-bee-muted">Category</label>
              <select
                value={form.category}
                onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                className="w-full rounded-xl border border-bee-borderSubtle bg-bee-bg px-3 py-2 text-xs text-bee-text"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c.replace('_', ' ')}
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs text-bee-muted">Title</label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                className="w-full rounded-xl border border-bee-borderSubtle bg-bee-bg px-3 py-2 text-xs text-bee-text"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs text-bee-muted">Approved Content</label>
            <textarea
              required
              rows={4}
              value={form.content}
              onChange={(e) => setForm((p) => ({ ...p, content: e.target.value }))}
              className="w-full rounded-xl border border-bee-borderSubtle bg-bee-bg px-3 py-2 text-xs text-bee-text"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-[1fr_120px_auto] sm:items-end">
            <div>
              <label className="mb-1 block text-xs text-bee-muted">
                Keywords (comma separated)
              </label>
              <input
                type="text"
                value={form.keywordsText}
                onChange={(e) => setForm((p) => ({ ...p, keywordsText: e.target.value }))}
                placeholder="hosting, domain, package"
                className="w-full rounded-xl border border-bee-borderSubtle bg-bee-bg px-3 py-2 text-xs text-bee-text"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-bee-muted">Sort Order</label>
              <input
                type="number"
                value={form.sort_order}
                onChange={(e) => setForm((p) => ({ ...p, sort_order: e.target.value }))}
                className="w-full rounded-xl border border-bee-borderSubtle bg-bee-bg px-3 py-2 text-xs text-bee-text"
              />
            </div>
            <label className="flex items-center gap-2 pb-2 text-xs text-bee-text">
              <input
                type="checkbox"
                checked={form.is_active}
                onChange={(e) => setForm((p) => ({ ...p, is_active: e.target.checked }))}
                className="accent-bee-gold"
              />
              Active
            </label>
          </div>

          <div className="flex gap-2 pt-1">
            <Button type="submit" size="sm" disabled={saving}>
              {saving ? 'Saving...' : 'Save entry'}
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setFormOpen(false)}>
              Cancel
            </Button>
          </div>
        </form>
      )}

      {loading ? (
        <p className="rounded-2xl border border-bee-borderSubtle bg-bee-surface p-8 text-center text-xs text-bee-muted">
          Loading knowledge entries...
        </p>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {items.map((item) => (
            <article
              key={item.id}
              className={`flex flex-col justify-between rounded-2xl border p-5 transition-colors ${
                item.is_active
                  ? 'border-bee-borderSubtle bg-bee-surface'
                  : 'border-white/5 bg-bee-surface/40 opacity-65'
              }`}
            >
              <div>
                <div className="mb-2 flex items-center justify-between gap-2">
                  <Badge tone="gold">{item.category.replace('_', ' ')}</Badge>
                  <button
                    type="button"
                    onClick={() => toggleActive(item)}
                    className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-medium transition-colors ${
                      item.is_active
                        ? 'bg-bee-green/30 text-[#A7D3B5]'
                        : 'bg-white/10 text-bee-muted'
                    }`}
                  >
                    {item.is_active ? 'Enabled' : 'Disabled'}
                  </button>
                </div>
                <h4 className="font-display text-lg font-semibold text-bee-text">
                  {item.title}
                </h4>
                <p className="mt-1.5 text-xs leading-relaxed text-bee-muted">{item.content}</p>
              </div>
              <div className="mt-4 flex items-center justify-end gap-2 border-t border-bee-borderSubtle pt-3">
                <button
                  type="button"
                  onClick={() => openEdit(item)}
                  className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs text-bee-muted hover:bg-white/5 hover:text-bee-gold"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(item.id)}
                  className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs text-bee-muted hover:bg-red-500/10 hover:text-red-300"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
