import { Minus, RotateCcw, UserCheck, X } from 'lucide-react';
import { BeeLogo } from '../common/BeeLogo.jsx';

export function ChatHeader({
  businessName,
  isAvailable,
  isEscalated,
  onMinimize,
  onClose,
  onReset,
  onRequestHuman,
}) {
  return (
    <header className="flex items-center justify-between border-b border-bee-borderSubtle bg-bee-surface px-4 py-3.5">
      <div className="flex min-w-0 items-center gap-3">
        <div className="relative shrink-0">
          <BeeLogo className="h-9 w-9" />
          <span
            className={`absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-bee-surface ${
              isAvailable ? 'bg-emerald-400' : 'bg-bee-gold'
            }`}
            aria-hidden="true"
          />
        </div>
        <div className="min-w-0">
          <h2 className="truncate font-display text-lg font-semibold leading-tight tracking-wide text-bee-text">
            BEE Assistant
          </h2>
          <p className="truncate text-[11px] text-bee-muted">
            {isEscalated
              ? 'Escalated to human team'
              : isAvailable
                ? `${businessName} • Online`
                : `${businessName} • Away`}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-1">
        {!isEscalated && (
          <button
            type="button"
            onClick={onRequestHuman}
            title="Talk to the BEE team"
            aria-label="Request human assistance"
            className="rounded-lg p-1.5 text-bee-muted transition-colors hover:bg-white/5 hover:text-bee-gold focus-gold"
          >
            <UserCheck className="h-4 w-4" />
          </button>
        )}
        <button
          type="button"
          onClick={onReset}
          title="Start new conversation"
          aria-label="Start new conversation"
          className="rounded-lg p-1.5 text-bee-muted transition-colors hover:bg-white/5 hover:text-bee-text focus-gold"
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={onMinimize}
          title="Minimize chat"
          aria-label="Minimize chat"
          className="rounded-lg p-1.5 text-bee-muted transition-colors hover:bg-white/5 hover:text-bee-text focus-gold"
        >
          <Minus className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={onClose}
          title="Close chat"
          aria-label="Close chat"
          className="rounded-lg p-1.5 text-bee-muted transition-colors hover:bg-white/5 hover:text-bee-text focus-gold"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </header>
  );
}
