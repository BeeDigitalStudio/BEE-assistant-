export function TypingIndicator() {
  return (
    <div className="flex items-start gap-2.5 animate-fade-up" role="status" aria-label="BEE Assistant is typing">
      <div className="flex items-center gap-1.5 rounded-2xl rounded-bl-sm border border-bee-borderSubtle bg-bee-surface px-4 py-3">
        <span
          className="h-1.5 w-1.5 rounded-full bg-bee-gold animate-dot-pulse"
          style={{ animationDelay: '0ms' }}
        />
        <span
          className="h-1.5 w-1.5 rounded-full bg-bee-gold animate-dot-pulse"
          style={{ animationDelay: '180ms' }}
        />
        <span
          className="h-1.5 w-1.5 rounded-full bg-bee-gold animate-dot-pulse"
          style={{ animationDelay: '360ms' }}
        />
      </div>
    </div>
  );
}
