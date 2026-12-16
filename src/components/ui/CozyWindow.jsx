const HEADER_TONES = {
  pink: 'bg-cozy-pink',
  sage: 'bg-cozy-sage',
  butter: 'bg-cozy-butter',
  lavender: 'bg-cozy-lavender',
  peach: 'bg-cozy-peach',
  cream: 'bg-cozy-paper',
}

export function CozyWindow({
  title,
  icon,
  headerTone = 'sage',
  headerRight,
  showWindowControls = true,
  footer,
  className = '',
  bodyClassName = '',
  children,
}) {
  return (
    <section
      className={`overflow-hidden rounded-2xl border-2 border-cozy-border bg-cozy-cream/95 shadow-cozy backdrop-blur-xs flex flex-col ${className}`}
    >
      <header
        className={`flex items-center justify-between gap-2 border-b-2 border-cozy-border px-3 py-2 ${HEADER_TONES[headerTone] || HEADER_TONES.sage}`}
      >
        <div className="flex items-center gap-2 min-w-0">
          {icon && <span className="shrink-0 text-cozy-cocoa">{icon}</span>}
          <h2 className="truncate text-sm font-extrabold tracking-tight text-cozy-cocoa">{title}</h2>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {headerRight}
          {showWindowControls && (
            <div className="hidden sm:flex items-center gap-1" aria-hidden="true">
              <span className="inline-flex h-4 w-4 items-center justify-center rounded border border-cozy-border bg-cozy-cream/90 text-[10px] font-bold leading-none text-cozy-cocoa">
                –
              </span>
              <span className="inline-flex h-4 w-4 items-center justify-center rounded border border-cozy-border bg-cozy-cream/90 text-[9px] font-bold leading-none text-cozy-cocoa">
                □
              </span>
              <span className="inline-flex h-4 w-4 items-center justify-center rounded border border-cozy-border bg-cozy-cream/90 text-[10px] font-bold leading-none text-cozy-cocoa">
                ×
              </span>
            </div>
          )}
        </div>
      </header>

      <div className={`p-3.5 flex-1 ${bodyClassName}`}>{children}</div>

      {footer && (
        <footer className="border-t border-cozy-border/20 bg-cozy-paper/55 px-3.5 py-2 flex items-center justify-end">
          {footer}
        </footer>
      )}
    </section>
  )
}
