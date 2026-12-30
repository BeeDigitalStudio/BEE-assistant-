import { MessageSquare, X } from 'lucide-react';
import { BeeLogo } from '../common/BeeLogo.jsx';

export function ChatLauncher({ isOpen, onClick, unreadHint = false }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={isOpen ? 'Close BEE Assistant' : 'Open BEE Assistant'}
      aria-expanded={isOpen}
      className="group fixed bottom-5 right-5 z-50 flex items-center gap-3 rounded-full border border-bee-gold/40 bg-bee-surface px-4 py-3 text-bee-text shadow-luxury transition-all duration-200 hover:border-bee-gold hover:shadow-goldGlow focus-gold sm:bottom-6 sm:right-6"
    >
      <div className="relative flex h-9 w-9 items-center justify-center rounded-full bg-bee-bg/70">
        {isOpen ? (
          <X className="h-4 w-4 text-bee-gold transition-transform duration-200 group-hover:rotate-90" />
        ) : (
          <BeeLogo className="h-7 w-7 transition-transform duration-200 group-hover:scale-105" />
        )}
        {!isOpen && (
          <span
            className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-bee-surface bg-emerald-400"
            aria-hidden="true"
          />
        )}
      </div>

      <div className="hidden pr-1 text-left sm:block">
        <p className="text-xs font-semibold tracking-wide text-bee-text">
          {isOpen ? 'Close Assistant' : 'BEE Assistant'}
        </p>
        <p className="text-[11px] text-bee-muted">
          {isOpen ? 'Click to minimize' : 'Ask us anything'}
        </p>
      </div>

      {!isOpen && !unreadHint && (
        <MessageSquare className="h-4 w-4 text-bee-gold/80 sm:hidden" aria-hidden="true" />
      )}
    </button>
  );
}
