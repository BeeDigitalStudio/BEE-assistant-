import { X } from 'lucide-react';
import { useState } from 'react';
import { BRAND } from '../../config/brand.js';
import { inquiryFormSchema } from '../../schemas/forms.js';
import { Button } from '../common/Button.jsx';

const INITIAL_FORM = {
  fullName: '',
  businessName: '',
  email: '',
  businessIndustry: '',
  requiredService: '',
  projectDescription: '',
  existingWebsite: '',
  budgetRange: '',
  projectTimeline: '',
};

export function InquiryDrawer({ isSubmitting, onSubmit, onClose }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [fieldErrors, setFieldErrors] = useState({});

  const update = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (fieldErrors[key]) {
      setFieldErrors((prev) => ({ ...prev, [key]: undefined }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const parsed = inquiryFormSchema.safeParse(form);
    if (!parsed.success) {
      const nextErrors = {};
      for (const issue of parsed.error.issues) {
        nextErrors[issue.path[0]] = issue.message;
      }
      setFieldErrors(nextErrors);
      return;
    }

    const res = await onSubmit(parsed.data);
    if (res?.ok) {
      setForm(INITIAL_FORM);
      setFieldErrors({});
    }
  };

  const inputCls =
    'w-full rounded-lg border border-bee-borderSubtle bg-bee-bg/90 px-3 py-2 text-xs text-bee-text placeholder:text-bee-muted/60 focus:border-bee-gold/60 focus:outline-none';

  return (
    <div className="absolute inset-0 z-20 flex flex-col bg-bee-bg/95 backdrop-blur-sm animate-fade-up">
      <div className="flex items-center justify-between border-b border-bee-borderSubtle bg-bee-surface px-4 py-3">
        <div>
          <h3 className="font-display text-lg font-semibold text-bee-text">
            Project Inquiry
          </h3>
          <p className="text-[11px] text-bee-muted">
            Contact details are optional until you&apos;re ready for follow-up.
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close inquiry form"
          className="rounded-lg p-1.5 text-bee-muted hover:bg-white/5 hover:text-bee-text focus-gold"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="flex-1 space-y-3 overflow-y-auto px-4 py-3.5">
        <div>
          <label className="mb-1 block text-[11px] font-medium text-bee-muted">
            Required Service *
          </label>
          <select
            value={form.requiredService}
            onChange={(e) => update('requiredService', e.target.value)}
            className={inputCls}
          >
            <option value="">Select a service...</option>
            {BRAND.services.map((s) => (
              <option key={s.title} value={s.title}>
                {s.title}
              </option>
            ))}
            <option value="Multiple Services / Full Package">
              Multiple Services / Full Package
            </option>
          </select>
          {fieldErrors.requiredService && (
            <p className="mt-1 text-[10.5px] text-red-300">{fieldErrors.requiredService}</p>
          )}
        </div>

        <div>
          <label className="mb-1 block text-[11px] font-medium text-bee-muted">
            Project Description *
          </label>
          <textarea
            rows={3}
            value={form.projectDescription}
            onChange={(e) => update('projectDescription', e.target.value)}
            placeholder="Share your goals, key features, or what you'd like to improve..."
            className={inputCls}
          />
          {fieldErrors.projectDescription && (
            <p className="mt-1 text-[10.5px] text-red-300">{fieldErrors.projectDescription}</p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className="mb-1 block text-[11px] font-medium text-bee-muted">
              Business Name
            </label>
            <input
              type="text"
              value={form.businessName}
              onChange={(e) => update('businessName', e.target.value)}
              placeholder="Acme Co."
              className={inputCls}
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-medium text-bee-muted">
              Industry
            </label>
            <input
              type="text"
              value={form.businessIndustry}
              onChange={(e) => update('businessIndustry', e.target.value)}
              placeholder="Hospitality, SaaS..."
              className={inputCls}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className="mb-1 block text-[11px] font-medium text-bee-muted">
              Budget Range
            </label>
            <select
              value={form.budgetRange}
              onChange={(e) => update('budgetRange', e.target.value)}
              className={inputCls}
            >
              <option value="">Select range...</option>
              {BRAND.budgetOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-medium text-bee-muted">
              Preferred Timeline
            </label>
            <select
              value={form.projectTimeline}
              onChange={(e) => update('projectTimeline', e.target.value)}
              className={inputCls}
            >
              <option value="">Select timeline...</option>
              {BRAND.timelineOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="mb-1 block text-[11px] font-medium text-bee-muted">
            Existing Website (optional)
          </label>
          <input
            type="text"
            value={form.existingWebsite}
            onChange={(e) => update('existingWebsite', e.target.value)}
            placeholder="https://example.com"
            className={inputCls}
          />
        </div>

        <div className="border-t border-bee-borderSubtle pt-3">
          <p className="mb-2 text-[11px] font-medium text-bee-gold/90">
            Contact Details (optional)
          </p>
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="mb-1 block text-[11px] font-medium text-bee-muted">
                Full Name
              </label>
              <input
                type="text"
                value={form.fullName}
                onChange={(e) => update('fullName', e.target.value)}
                placeholder="Your name"
                className={inputCls}
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-medium text-bee-muted">
                Email Address
              </label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => update('email', e.target.value)}
                placeholder="you@company.com"
                className={inputCls}
              />
              {fieldErrors.email && (
                <p className="mt-1 text-[10.5px] text-red-300">{fieldErrors.email}</p>
              )}
            </div>
          </div>
        </div>

        <p className="text-[10.5px] leading-relaxed text-bee-muted/80">
          By submitting, you agree that BEE Digital Studio may review your project details
          solely to respond to your inquiry. Never submit passwords or payment credentials.
        </p>

        <div className="flex gap-2 pb-1 pt-1">
          <Button
            type="submit"
            disabled={isSubmitting}
            className="flex-1"
            size="md"
          >
            {isSubmitting ? 'Submitting...' : 'Submit Project Inquiry'}
          </Button>
          <Button variant="ghost" size="md" onClick={onClose}>
            Cancel
          </Button>
        </div>
      </form>
    </div>
  );
}
