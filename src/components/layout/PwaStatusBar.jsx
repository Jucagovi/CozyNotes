import { useEffect, useState } from 'react'
import { Download, WifiOff, X } from 'lucide-react'

export function PwaStatusBar() {
  const [online, setOnline] = useState(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  )
  const [installPrompt, setInstallPrompt] = useState(null)
  const [dismissed, setDismissed] = useState(false)

  useEffect(() => {
    const onOnline = () => setOnline(true)
    const onOffline = () => setOnline(false)
    const onBeforeInstall = (e) => {
      e.preventDefault()
      setInstallPrompt(e)
    }
    const onInstalled = () => {
      setInstallPrompt(null)
    }

    window.addEventListener('online', onOnline)
    window.addEventListener('offline', onOffline)
    window.addEventListener('beforeinstallprompt', onBeforeInstall)
    window.addEventListener('appinstalled', onInstalled)

    return () => {
      window.removeEventListener('online', onOnline)
      window.removeEventListener('offline', onOffline)
      window.removeEventListener('beforeinstallprompt', onBeforeInstall)
      window.removeEventListener('appinstalled', onInstalled)
    }
  }, [])

  const handleInstall = async () => {
    if (!installPrompt) return
    await installPrompt.prompt()
    await installPrompt.userChoice
    setInstallPrompt(null)
  }

  if (online && (!installPrompt || dismissed)) return null

  return (
    <div className="mb-3 flex flex-wrap items-center justify-center gap-2">
      {!online && (
        <div className="inline-flex items-center gap-1.5 rounded-full border-2 border-cozy-border bg-cozy-butter px-3 py-1 text-xs font-extrabold text-cozy-cocoa shadow-cozy-sm">
          <WifiOff className="h-3.5 w-3.5" />
          <span>Sin conexión · Tus cambios siguen guardándose en este dispositivo</span>
        </div>
      )}

      {installPrompt && !dismissed && (
        <div className="inline-flex items-center gap-2 rounded-full border-2 border-cozy-border bg-cozy-cream/95 px-3 py-1 text-xs font-extrabold text-cozy-cocoa shadow-cozy-sm">
          <button
            type="button"
            onClick={() => void handleInstall()}
            className="inline-flex items-center gap-1.5 cursor-pointer hover:underline"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Instalar CozyNotes como app</span>
          </button>
          <button
            type="button"
            onClick={() => setDismissed(true)}
            aria-label="Ocultar aviso de instalación"
            className="text-cozy-cocoa-light hover:text-cozy-cocoa cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  )
}
