import { useEffect, useState } from 'react'
import {
  Calendar,
  CheckSquare,
  Eye,
  EyeOff,
  Heart,
  Home,
  LayoutGrid,
  Palette,
  Settings,
  Sparkles,
  Sun,
} from 'lucide-react'
import cozyBgDesktop from '@/assets/cozy-bg-desktop.jpg'
import guineaPigsClock from '@/assets/guinea-pigs-clock.jpg'
import guineaPigsEmpty from '@/assets/guinea-pigs-empty.jpg'
import { CozyBadge, CozyButton, CozyCard, CozyModal, CozyWindow } from '@/components/ui'

const PALETTE = [
  { name: 'Cream', hex: '#fdfaf2', bg: 'bg-cozy-cream' },
  { name: 'Paper', hex: '#f6efe1', bg: 'bg-cozy-paper' },
  { name: 'Sage', hex: '#d5e2cb', bg: 'bg-cozy-sage' },
  { name: 'Sage Dark', hex: '#9db88b', bg: 'bg-cozy-sage-dark' },
  { name: 'Forest', hex: '#2c483d', bg: 'bg-cozy-forest' },
  { name: 'Pink', hex: '#f6c8cc', bg: 'bg-cozy-pink' },
  { name: 'Lavender', hex: '#dfd4f5', bg: 'bg-cozy-lavender' },
  { name: 'Butter', hex: '#f7e6b5', bg: 'bg-cozy-butter' },
  { name: 'Peach', hex: '#f7d7bf', bg: 'bg-cozy-peach' },
  { name: 'Cocoa', hex: '#4f3b31', bg: 'bg-cozy-cocoa' },
]

export function StyleguidePage() {
  const [modalOpen, setModalOpen] = useState(false)
  const [hideOverlay, setHideOverlay] = useState(false)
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

  return (
    <div
      className="relative min-h-dvh w-full bg-cover bg-center bg-fixed"
      style={{ backgroundImage: `url(${cozyBgDesktop})` }}
    >
      <div className="fixed top-4 right-4 z-40">
        <CozyButton
          size="sm"
          variant="secondary"
          icon={hideOverlay ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
          onClick={() => setHideOverlay((v) => !v)}
        >
          {hideOverlay ? 'Mostrar Styleguide' : 'Ver fondo limpio'}
        </CozyButton>
      </div>

      {!hideOverlay && (
        <div className="mx-auto max-w-6xl px-4 py-6 pb-28 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <CozyCard className="flex items-center gap-3 py-2.5 px-4">
              <img
                src="./pwa-icon-512.png"
                alt="Icono CozyNotes con dos cobayas"
                className="h-12 w-12 rounded-xl border-2 border-cozy-border object-cover"
              />
              <div>
                <h1 className="font-pixel text-xl sm:text-2xl text-cozy-cocoa leading-tight">
                  CozyNotes
                </h1>
                <p className="text-xs text-cozy-cocoa-light font-semibold">
                  Fase 1 · Sistema de Diseño e Ilustraciones (2 Cobayas)
                </p>
              </div>
            </CozyCard>

            <div className="flex flex-wrap items-center gap-2">
              <CozyBadge tone="sage">Tailwind v4 Cozy Theme</CozyBadge>
              <CozyBadge tone="pink">2 Cobayas</CozyBadge>
              <CozyBadge tone="butter">PWA Ready</CozyBadge>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-start">
            <div className="flex flex-col items-center gap-3">
              <div className="w-full rounded-3xl border-2 border-cozy-border bg-cozy-paper p-3 shadow-cozy">
                <div className="relative aspect-16/10 w-full overflow-hidden rounded-2xl border-2 border-cozy-border bg-cozy-forest">
                  <img
                    src={guineaPigsClock}
                    alt="Dos cobayas asomándose en el reloj retro"
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-x-0 top-3 flex flex-col items-center text-cozy-cream drop-shadow">
                    <span className="font-pixel text-3xl sm:text-4xl tracking-wider">
                      {timeString}
                    </span>
                    <span className="mt-1 text-xs font-bold uppercase tracking-widest text-cozy-butter">
                      {dateString}
                    </span>
                  </div>
                </div>
                <div className="mt-2 flex items-center justify-between px-2">
                  <div className="flex gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full border border-cozy-border bg-cozy-sage" />
                    <span className="h-2.5 w-2.5 rounded-full border border-cozy-border bg-cozy-pink" />
                  </div>
                  <span className="text-[11px] font-bold text-cozy-cocoa-light">
                    ¡Buenas tardes! ♡
                  </span>
                </div>
              </div>
            </div>

            <CozyWindow
              title="Tipografía y Frase del Día"
              headerTone="pink"
              icon={<Heart className="h-4 w-4 fill-cozy-cream" />}
              footer={
                <CozyButton size="sm" variant="pink" onClick={() => setModalOpen(true)}>
                  Probar CozyModal →
                </CozyButton>
              }
            >
              <p className="font-hand text-2xl sm:text-3xl text-cozy-cocoa leading-snug text-center py-2">
                “Haz de hoy una página que merezca releerse.” ♡
              </p>
              <div className="mt-3 space-y-1 border-t border-cozy-border/15 pt-2.5 text-xs text-cozy-cocoa-light">
                <p>
                  <span className="font-pixel text-cozy-cocoa">Silkscreen</span> — Títulos y reloj
                </p>
                <p>
                  <span className="font-bold text-cozy-cocoa">Nunito</span> — Texto principal y UI
                </p>
                <p>
                  <span className="font-hand text-base text-cozy-cocoa">Caveat</span> — Frases y notas
                </p>
              </div>
            </CozyWindow>

            <CozyWindow
              title="Tareas de Hoy (Estado vacío)"
              headerTone="sage"
              icon={<CheckSquare className="h-4 w-4" />}
              headerRight={
                <span className="text-xs font-bold text-cozy-cocoa/80 mr-1">0 / 0</span>
              }
              footer={
                <CozyButton size="sm" variant="secondary">
                  Ver todo →
                </CozyButton>
              }
            >
              <div className="flex flex-col items-center text-center py-1">
                <img
                  src={guineaPigsEmpty}
                  alt="Dos cobayas descansando junto a una margarita"
                  className="h-28 w-28 rounded-2xl object-cover mix-blend-multiply"
                />
                <p className="mt-1 text-xs font-semibold text-cozy-cocoa-light">
                  Nada pendiente por hoy — pulsa + para planear tu día.
                </p>
              </div>
            </CozyWindow>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <CozyWindow
              title="Paleta de Colores Cozy"
              headerTone="butter"
              icon={<Palette className="h-4 w-4" />}
            >
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                {PALETTE.map((swatch) => (
                  <div
                    key={swatch.name}
                    className="flex flex-col items-center rounded-xl border border-cozy-border/30 bg-white/70 p-2"
                  >
                    <span
                      className={`h-9 w-full rounded-lg border border-cozy-border/40 ${swatch.bg}`}
                    />
                    <span className="mt-1.5 text-xs font-bold text-cozy-cocoa">{swatch.name}</span>
                    <span className="text-[10px] font-mono text-cozy-cocoa-light">{swatch.hex}</span>
                  </div>
                ))}
              </div>
            </CozyWindow>

            <CozyWindow
              title="Botones, Badges y Tonos de Ventana"
              headerTone="lavender"
              icon={<Sparkles className="h-4 w-4" />}
            >
              <div className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  <CozyButton variant="primary">Primario</CozyButton>
                  <CozyButton variant="secondary">Secundario</CozyButton>
                  <CozyButton variant="pink" icon={<Heart className="h-3.5 w-3.5" />}>
                    Rosa Cozy
                  </CozyButton>
                  <CozyButton variant="ghost">Fantasma</CozyButton>
                </div>

                <div className="flex flex-wrap gap-2">
                  <CozyBadge tone="sage">Hábitos</CozyBadge>
                  <CozyBadge tone="pink">Bienestar</CozyBadge>
                  <CozyBadge tone="butter">Objetivos</CozyBadge>
                  <CozyBadge tone="lavender">Cuenta atrás</CozyBadge>
                  <CozyBadge tone="peach">Notas rápidas</CozyBadge>
                  <CozyBadge tone="cream">Diario</CozyBadge>
                </div>
              </div>
            </CozyWindow>
          </div>
        </div>
      )}

      {!hideOverlay && (
        <nav
          aria-label="Navegación de muestra"
          className="fixed bottom-4 left-1/2 z-30 -translate-x-1/2 rounded-full border-2 border-cozy-border bg-cozy-cream/95 px-3 py-1.5 shadow-cozy backdrop-blur-xs"
        >
          <ul className="flex items-center gap-1 sm:gap-2">
            {[
              { label: 'Home', icon: Home, active: true },
              { label: 'Calendar', icon: Calendar, active: false },
              { label: 'My Day', icon: Sun, active: false },
              { label: 'Explore', icon: LayoutGrid, active: false },
              { label: 'Settings', icon: Settings, active: false },
            ].map(({ label, icon: Icon, active }) => (
              <li key={label}>
                <button
                  type="button"
                  className={`flex flex-col items-center rounded-full px-3 py-1 text-[11px] font-bold transition-colors cursor-pointer ${
                    active
                      ? 'bg-cozy-sage text-cozy-cocoa border border-cozy-border/40'
                      : 'text-cozy-cocoa-light hover:bg-cozy-paper'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{label}</span>
                </button>
              </li>
            ))}
          </ul>
        </nav>
      )}

      <CozyModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Ejemplo de CozyModal"
        headerTone="peach"
        icon={<Sparkles className="h-4 w-4" />}
        footer={
          <div className="flex gap-2">
            <CozyButton size="sm" variant="secondary" onClick={() => setModalOpen(false)}>
              Cerrar
            </CozyButton>
            <CozyButton size="sm" variant="primary" onClick={() => setModalOpen(false)}>
              ¡Me encanta!
            </CozyButton>
          </div>
        }
      >
        <p className="text-sm text-cozy-cocoa leading-relaxed">
          Así se verán los diálogos para crear tareas, eventos, hábitos o notas rápidas en{' '}
          <strong>CozyNotes</strong>, tanto en Windows 10/11 como en el Pixel.
        </p>
      </CozyModal>
    </div>
  )
}
