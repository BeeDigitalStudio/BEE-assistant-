import { Sparkles } from 'lucide-react';
import { formatTimestamp } from '../../utils/formatters.js';

export function MessageBubble({ message }) {
  const isUser = message.role === 'user';
  const recommended = message.metadata?.recommendedServices || [];

  return (
    <div
      className={`flex flex-col animate-fade-up ${isUser ? 'items-end' : 'items-start'}`}
    >
      <div
        className={`max-w-[86%] whitespace-pre-wrap break-words rounded-2xl px-4 py-2.5 text-[13.5px] leading-relaxed ${
          isUser
            ? 'rounded-br-sm border border-bee-green/50 bg-bee-green/35 text-bee-text'
            : 'rounded-bl-sm border border-bee-borderSubtle bg-bee-surface text-bee-text'
        } ${message.optimistic ? 'opacity-80' : ''}`}
      >
        {message.content}

        {!isUser && recommended.length > 0 && (
          <div className="mt-2.5 flex flex-wrap gap-1.5 border-t border-bee-borderSubtle pt-2">
            {recommended.slice(0, 3).map((service) => (
              <span
                key={service}
                className="inline-flex items-center gap-1 rounded-full border border-bee-gold/25 bg-bee-gold/10 px-2 py-0.5 text-[10.5px] font-medium text-bee-gold"
              >
                <Sparkles className="h-2.5 w-2.5" aria-hidden="true" />
                {service}
              </span>
            ))}
          </div>
        )}
      </div>

      <span className="mt-1 px-1 text-[10px] text-bee-muted/80">
        {isUser ? 'You' : 'BEE Assistant'}
        {message.created_at ? ` • ${formatTimestamp(message.created_at)}` : ''}
      </span>
    </div>
  );
}
