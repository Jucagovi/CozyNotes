const BADGE_TONES = {
  pink: 'bg-cozy-pink-soft border-cozy-pink text-cozy-cocoa',
  sage: 'bg-cozy-sage-soft border-cozy-sage-dark text-cozy-cocoa',
  butter: 'bg-cozy-butter/70 border-cozy-border/40 text-cozy-cocoa',
  lavender: 'bg-cozy-lavender/70 border-cozy-border/40 text-cozy-cocoa',
  peach: 'bg-cozy-peach/70 border-cozy-border/40 text-cozy-cocoa',
  cream: 'bg-cozy-cream border-cozy-border/40 text-cozy-cocoa',
}

export function CozyBadge({ tone = 'sage', className = '', children }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-bold ${BADGE_TONES[tone] || BADGE_TONES.sage} ${className}`}
    >
      {children}
    </span>
  )
}
