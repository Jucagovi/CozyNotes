export function CozyCard({ className = '', children }) {
  return (
    <div
      className={`rounded-2xl border-2 border-cozy-border bg-cozy-cream/95 p-4 shadow-cozy-sm backdrop-blur-xs ${className}`}
    >
      {children}
    </div>
  )
}
