export function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  type = 'button',
  children,
  ...props
}) {
  const variants = {
    primary:
      'bg-bee-gold text-bee-bg hover:bg-bee-goldHover border border-transparent shadow-sm',
    secondary:
      'bg-bee-surfaceLight text-bee-text hover:bg-bee-green/35 border border-bee-border',
    ghost:
      'bg-transparent text-bee-muted hover:text-bee-text hover:bg-white/5 border border-transparent',
    danger:
      'bg-red-500/10 text-red-300 hover:bg-red-500/20 border border-red-400/25',
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-xs rounded-lg',
    md: 'px-4 py-2.5 text-sm rounded-xl',
    lg: 'px-6 py-3 text-sm rounded-xl',
  };

  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 font-medium transition-all duration-150 focus-gold disabled:opacity-45 disabled:cursor-not-allowed ${variants[variant] || variants.primary} ${sizes[size] || sizes.md} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
