import { LayoutGrid } from 'lucide-react'
import { Link } from 'react-router-dom'
import { CozyBadge, CozyWindow } from '@/components/ui'
import { PLANNER_MODULES } from '@/lib/modulesRegistry'

const ICON_BG = {
  pink: 'bg-cozy-pink-soft',
  sage: 'bg-cozy-sage-soft',
  butter: 'bg-cozy-butter/70',
  lavender: 'bg-cozy-lavender/70',
  peach: 'bg-cozy-peach/70',
  cream: 'bg-cozy-paper',
}

export function ExplorePage() {
  return (
    <div className="space-y-4">
      <CozyWindow
        title="Explorar todos los módulos (16)"
        headerTone="sage"
        icon={<LayoutGrid className="h-4 w-4" />}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {PLANNER_MODULES.map((mod) => {
            const Icon = mod.icon
            return (
              <Link
                key={mod.id}
                to={mod.path}
                className="group flex items-start gap-3 rounded-2xl border-2 border-cozy-border/40 bg-white/80 p-3 transition-all hover:-translate-y-0.5 hover:border-cozy-border hover:shadow-cozy-sm"
              >
                <span
                  className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-cozy-border/40 text-cozy-cocoa ${ICON_BG[mod.tone] || ICON_BG.cream}`}
                >
                  <Icon className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="truncate text-sm font-extrabold text-cozy-cocoa">{mod.label}</h3>
                    <CozyBadge tone={mod.implemented ? 'sage' : 'cream'} className="text-[10px]">
                      {mod.implemented ? 'Activo' : `F${mod.phase}`}
                    </CozyBadge>
                  </div>
                  <p className="mt-1 text-xs text-cozy-cocoa-light line-clamp-2">
                    {mod.description}
                  </p>
                </div>
              </Link>
            )
          })}
        </div>
      </CozyWindow>
    </div>
  )
}
