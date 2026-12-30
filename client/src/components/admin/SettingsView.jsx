import { useCallback, useEffect, useState } from 'react';
import { fetchAdminSettings, updateAdminSettings } from '../../api/adminApi.js';
import { extractApiError } from '../../api/client.js';
import { Button } from '../common/Button.jsx';

export function SettingsView({ token, onError, onSuccess }) {
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    try {
      const { settings } = await fetchAdminSettings(token);
      setForm({
        welcome_message: settings.welcome_message || '',
        is_available: Boolean(settings.is_available),
        availability_message: settings.availability_message || '',
        business_name: settings.business_name || '',
        business_tagline: settings.business_tagline || '',
        business_email: settings.business_email || '',
        business_website: settings.business_website || '',
        notification_email: settings.notification_email || '',
        notify_on_new_lead: Boolean(settings.notify_on_new_lead),
        notify_on_escalation: Boolean(settings.notify_on_escalation),
        retention_days: settings.retention_days ?? 365,
      });
    } catch (err) {
      onError(extractApiError(err, 'Unable to load assistant settings.'));
    }
  }, [token, onError]);

  useEffect(() => {
    load();
  }, [load]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateAdminSettings(token, {
        ...form,
        retention_days: Number(form.retention_days) || 365,
      });
      onSuccess('Assistant settings saved.');
    } catch (err) {
      onError(extractApiError(err, 'Unable to save settings.'));
    } finally {
      setSaving(false);
    }
  };

  if (!form) {
    return (
      <p className="rounded-2xl border border-bee-borderSubtle bg-bee-surface p-8 text-center text-xs text-bee-muted">
        Loading settings...
      </p>
    );
  }

  const inputCls =
    'w-full rounded-xl border border-bee-borderSubtle bg-bee-bg px-3.5 py-2.5 text-xs text-bee-text focus:border-bee-gold/60 focus:outline-none';

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-3xl space-y-6 rounded-2xl border border-bee-borderSubtle bg-bee-surface p-6"
    >
      <section className="space-y-4">
        <h3 className="font-display text-xl font-semibold text-bee-text">
          Assistant Behavior &amp; Welcome
        </h3>
        <div>
          <label className="mb-1 block text-xs text-bee-muted">Welcome Message</label>
          <textarea
            rows={4}
            required
            value={form.welcome_message}
            onChange={(e) => setForm((p) => ({ ...p, welcome_message: e.target.value }))}
            className={inputCls}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-[auto_1fr] sm:items-center">
          <label className="flex items-center gap-2.5 text-xs text-bee-text">
            <input
              type="checkbox"
              checked={form.is_available}
              onChange={(e) => setForm((p) => ({ ...p, is_available: e.target.checked }))}
              className="accent-bee-gold"
            />
            Assistant Available Online
          </label>
          <input
            type="text"
            value={form.availability_message}
            onChange={(e) => setForm((p) => ({ ...p, availability_message: e.target.value }))}
            placeholder="Online — ready to help your business grow"
            className={inputCls}
          />
        </div>
      </section>

      <section className="space-y-4 border-t border-bee-borderSubtle pt-5">
        <h3 className="font-display text-xl font-semibold text-bee-text">
          Business Information
        </h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs text-bee-muted">Business Name</label>
            <input
              type="text"
              required
              value={form.business_name}
              onChange={(e) => setForm((p) => ({ ...p, business_name: e.target.value }))}
              className={inputCls}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-bee-muted">Tagline</label>
            <input
              type="text"
              value={form.business_tagline}
              onChange={(e) => setForm((p) => ({ ...p, business_tagline: e.target.value }))}
              className={inputCls}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-bee-muted">Contact Email</label>
            <input
              type="email"
              value={form.business_email}
              onChange={(e) => setForm((p) => ({ ...p, business_email: e.target.value }))}
              placeholder="hello@example.com"
              className={inputCls}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-bee-muted">Website URL</label>
            <input
              type="url"
              value={form.business_website}
              onChange={(e) => setForm((p) => ({ ...p, business_website: e.target.value }))}
              placeholder="https://..."
              className={inputCls}
            />
          </div>
        </div>
      </section>

      <section className="space-y-4 border-t border-bee-borderSubtle pt-5">
        <h3 className="font-display text-xl font-semibold text-bee-text">
          Notifications &amp; Data Retention
        </h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs text-bee-muted">Notification Email</label>
            <input
              type="email"
              value={form.notification_email}
              onChange={(e) => setForm((p) => ({ ...p, notification_email: e.target.value }))}
              placeholder="team@example.com"
              className={inputCls}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-bee-muted">
              Conversation Retention (days)
            </label>
            <input
              type="number"
              min={30}
              max={3650}
              value={form.retention_days}
              onChange={(e) => setForm((p) => ({ ...p, retention_days: e.target.value }))}
              className={inputCls}
            />
          </div>
        </div>
        <div className="flex flex-wrap gap-6 text-xs text-bee-text">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={form.notify_on_new_lead}
              onChange={(e) =>
                setForm((p) => ({ ...p, notify_on_new_lead: e.target.checked }))
              }
              className="accent-bee-gold"
            />
            Notify on new lead inquiry
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={form.notify_on_escalation}
              onChange={(e) =>
                setForm((p) => ({ ...p, notify_on_escalation: e.target.checked }))
              }
              className="accent-bee-gold"
            />
            Notify on human escalation
          </label>
        </div>
      </section>

      <div className="pt-2">
        <Button type="submit" disabled={saving}>
          {saving ? 'Saving...' : 'Save settings'}
        </Button>
      </div>
    </form>
  );
}
