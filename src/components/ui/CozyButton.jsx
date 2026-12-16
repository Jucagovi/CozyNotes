const VARIANT_CLASSES = {
  primary:
    'bg-cozy-sage text-cozy-cocoa border-2 border-cozy-border hover:bg-cozy-sage-dark/70 shadow-cozy-sm',
  secondary:
    'bg-cozy-cream text-cozy-cocoa border-2 border-cozy-border hover:bg-cozy-paper shadow-cozy-sm',
  pink: 'bg-cozy-pink text-cozy-cocoa border-2 border-cozy-border hover:bg-cozy-pink/80 shadow-cozy-sm',
  ghost: 'bg-transparent text-cozy-cocoa border border-transparent hover:bg-cozy-paper/80',
}

const SIZE_CLASSES = {
  sm: 'px-3 py-1 text-xs gap-1.5',
  md: 'px-4 py-2 text-sm gap-2',
}

export function CozyButton({
  variant = 'secondary',
  size = 'md',
  icon,
  className = '',
  children,
  ...props
}) {
  return (
    <button
      type="button"
      className={`inline-flex items-center justify-center rounded-full font-bold transition-all duration-150 active:translate-y-0.5 disabled:opacity-50 disabled:pointer-events-none cursor-pointer ${VARIANT_CLASSES[variant] || VARIANT_CLASSES.secondary} ${SIZE_CLASSES[size] || SIZE_CLASSES.md} ${className}`}
      {...props}
    >
      {icon}
      {children}
    </button>
  )
}
