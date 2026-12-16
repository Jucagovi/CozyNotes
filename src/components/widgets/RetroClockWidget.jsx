import { useEffect, useState } from 'react'
import guineaPigsClock from '@/assets/guinea-pigs-clock.jpg'

function getGreeting(hour) {
  if (hour >= 6 && hour < 13) return '¡Buenos días'
  if (hour >= 13 && hour < 21) return '¡Buenas tardes'
  return '¡Buenas noches'
}

export function RetroClockWidget({ name }) {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000)
    return () => window.clearInterval(id)
  }, [])

  const timeString = now.toLocaleTimeString('es-ES', {
    hour: '2-digit',
    minute: '2-digit',
  })

  const dateString = now.toLocaleDateString('es-ES', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  })

  const greeting = `${getGreeting(now.getHours())}, ${name}! ♡`

  return (
    <div className="flex flex-col sm:flex-row items-center gap-3">
      <div className="w-full sm:max-w-[270px] rounded-3xl border-2 border-cozy-border bg-cozy-paper/95 p-2.5 shadow-cozy">
        <div className="relative aspect-16/10 w-full overflow-hidden rounded-2xl border-2 border-cozy-border bg-cozy-forest">
          <img
            src={guineaPigsClock}
            alt="Dos cobayas asomándose en el monitor retro"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-x-0 top-2.5 flex flex-col items-center text-cozy-cream drop-shadow">
            <span className="font-pixel text-2xl sm:text-3xl tracking-wider leading-none">
              {timeString}
            </span>
            <span className="mt-1 text-[11px] font-bold uppercase tracking-widest text-cozy-butter">
              {dateString}
            </span>
          </div>
        </div>
        <div className="mt-2 flex items-center justify-between px-2">
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full border border-cozy-border bg-cozy-sage" />
            <span className="h-2.5 w-2.5 rounded-full border border-cozy-border bg-cozy-pink" />
          </div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-cozy-cocoa-light">
            CozyOS
          </span>
        </div>
      </div>

      <div className="relative rounded-2xl border-2 border-cozy-border bg-cozy-cream/95 px-4 py-3 shadow-cozy-sm text-center sm:text-left max-w-[200px]">
        <p className="text-sm font-extrabold text-cozy-cocoa leading-snug">{greeting}</p>
        <p className="mt-1 text-[11px] font-semibold text-cozy-cocoa-light">
          Un pasito pequeño cada día.
        </p>
      </div>
    </div>
  )
}
