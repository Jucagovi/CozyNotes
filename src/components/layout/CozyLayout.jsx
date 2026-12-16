import { Calendar, Home, LayoutGrid, Settings, Sun } from 'lucide-react'
import { NavLink, Outlet } from 'react-router-dom'
import cozyBgDesktop from '@/assets/cozy-bg-desktop.jpg'
import { PwaStatusBar } from './PwaStatusBar'

const DOCK_ITEMS = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/calendar', label: 'Calendario', icon: Calendar, end: false },
  { to: '/my-day', label: 'Mi Día', icon: Sun, end: false },
  { to: '/explore', label: 'Explorar', icon: LayoutGrid, end: false },
  { to: '/settings', label: 'Ajustes', icon: Settings, end: false },
]

export function CozyLayout() {
  return (
    <div
      className="relative min-h-dvh w-full bg-cover bg-center bg-fixed"
      style={{ backgroundImage: `url(${cozyBgDesktop})` }}
    >
      <div className="min-h-dvh w-full bg-cozy-sage/10 sm:bg-transparent">
        <div className="mx-auto max-w-7xl px-3 sm:px-5 pt-3 sm:pt-5 pb-24 sm:pb-28">
          <PwaStatusBar />
          <Outlet />
        </div>
      </div>

      <nav
        aria-label="Navegación principal"
        className="fixed bottom-3 sm:bottom-4 left-1/2 z-40 -translate-x-1/2 w-[calc(100%-1.5rem)] max-w-md sm:w-auto rounded-full border-2 border-cozy-border bg-cozy-cream/95 px-2 sm:px-3 py-1.5 shadow-cozy backdrop-blur-xs"
      >
        <ul className="flex items-center justify-around sm:justify-center gap-1 sm:gap-2">
          {DOCK_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <li key={to}>
              <NavLink
                to={to}
                end={end}
                className={({ isActive }) =>
                  `flex flex-col items-center justify-center rounded-full px-3 sm:px-4 py-1 text-[11px] font-bold transition-all ${
                    isActive
                      ? 'bg-cozy-sage text-cozy-cocoa border border-cozy-border/50 shadow-cozy-sm'
                      : 'text-cozy-cocoa-light hover:bg-cozy-paper hover:text-cozy-cocoa'
                  }`
                }
              >
                <Icon className="h-4 w-4 mb-0.5" />
                <span>{label}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  )
}
