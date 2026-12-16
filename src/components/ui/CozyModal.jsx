import { useEffect } from 'react'
import { X } from 'lucide-react'
import { CozyWindow } from './CozyWindow'

export function CozyModal({
  open,
  onClose,
  title,
  icon,
  headerTone = 'pink',
  children,
  footer,
}) {
  useEffect(() => {
    if (!open) return
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-cozy-cocoa/40 p-4 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div className="w-full max-w-lg" onClick={(e) => e.stopPropagation()}>
        <CozyWindow
          title={title}
          icon={icon}
          headerTone={headerTone}
          showWindowControls={false}
          headerRight={
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar"
              className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-cozy-border bg-cozy-cream text-cozy-cocoa hover:bg-cozy-paper cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          }
          footer={footer}
        >
          {children}
        </CozyWindow>
      </div>
    </div>
  )
}
