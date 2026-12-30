import { UserCheck } from 'lucide-react';

export function HandoverBanner({ reason, onOpenInquiry }) {
  return (
    <div className="mx-4 mt-2 flex items-start gap-2.5 rounded-xl border border-bee-gold/30 bg-bee-gold/10 px-3 py-2.5 text-xs text-bee-text">
      <UserCheck className="mt-0.5 h-4 w-4 shrink-0 text-bee-gold" aria-hidden="true" />
      <div className="min-w-0 flex-1">
        <p className="font-medium text-bee-gold">Handed over to the BEE team</p>
        <p className="mt-0.5 text-[11px] text-bee-muted">
          {reason || 'A team specialist has been flagged to review this conversation.'}
        </p>
        <button
          type="button"
          onClick={onOpenInquiry}
          className="mt-1.5 text-[11px] font-semibold text-bee-gold underline underline-offset-2 hover:text-bee-goldHover focus-gold"
        >
          Share contact details for follow-up
        </button>
      </div>
    </div>
  );
}
