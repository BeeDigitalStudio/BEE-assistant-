export function QuickReplies({ actions = [], disabled = false, onSelect }) {
  if (!actions.length) return null;

  return (
    <div
      className="flex flex-wrap gap-1.5 px-4 pb-2 pt-1"
      role="group"
      aria-label="Suggested actions"
    >
      {actions.map((label) => (
        <button
          key={label}
          type="button"
          disabled={disabled}
          onClick={() => onSelect(label)}
          className="rounded-full border border-bee-gold/25 bg-bee-surface/90 px-3 py-1.5 text-[11.5px] font-medium text-bee-text/95 transition-all duration-150 hover:border-bee-gold/60 hover:bg-bee-gold/10 hover:text-bee-gold focus-gold disabled:opacity-40"
        >
          {label}
        </button>
      ))}
    </div>
  );
}
