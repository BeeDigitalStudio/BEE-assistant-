const TONES = {
  gold: 'bg-bee-gold/15 text-bee-gold border-bee-gold/30',
  green: 'bg-bee-green/25 text-[#A7D3B5] border-bee-green/50',
  info: 'bg-sky-500/10 text-sky-300 border-sky-400/25',
  danger: 'bg-red-500/10 text-red-300 border-red-400/25',
  muted: 'bg-white/5 text-bee-muted border-white/10',
};

export function Badge({ tone = 'muted', children, className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium tracking-wide whitespace-nowrap ${TONES[tone] || TONES.muted} ${className}`}
    >
      {children}
    </span>
  );
}
