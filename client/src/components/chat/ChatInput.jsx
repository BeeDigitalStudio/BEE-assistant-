import { Send } from 'lucide-react';
import { useRef, useState } from 'react';

export function ChatInput({ disabled, onSend }) {
  const [value, setValue] = useState('');
  const textareaRef = useRef(null);

  const handleSubmit = (e) => {
    e?.preventDefault();
    const trimmed = value.trim();
    if (!trimmed || disabled) return;
    onSend(trimmed);
    setValue('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.focus();
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleChange = (e) => {
    const next = e.target.value.slice(0, 2000);
    setValue(next);
    const el = textareaRef.current;
    if (el) {
      el.style.height = 'auto';
      el.style.height = `${Math.min(el.scrollHeight, 108)}px`;
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="border-t border-bee-borderSubtle bg-bee-surface px-3 pb-2.5 pt-2.5"
    >
      <div className="flex items-end gap-2 rounded-xl border border-bee-border bg-bee-bg/80 px-3 py-2 transition-colors focus-within:border-bee-gold/60">
        <textarea
          ref={textareaRef}
          rows={1}
          value={value}
          disabled={disabled}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          placeholder="Tell us about your project..."
          aria-label="Message BEE Assistant"
          className="max-h-28 flex-1 resize-none bg-transparent text-[13.5px] leading-5 text-bee-text placeholder:text-bee-muted/70 focus:outline-none disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={disabled || !value.trim()}
          aria-label="Send message"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-bee-gold text-bee-bg transition-all duration-150 hover:bg-bee-goldHover focus-gold disabled:bg-bee-surfaceLight disabled:text-bee-muted/50"
        >
          <Send className="h-3.5 w-3.5" />
        </button>
      </div>
      <div className="mt-1.5 flex items-center justify-between px-1 text-[10px] text-bee-muted/75">
        <span>AI assistant • Never share passwords or card details</span>
        {value.length > 1500 && <span>{value.length}/2000</span>}
      </div>
    </form>
  );
}
