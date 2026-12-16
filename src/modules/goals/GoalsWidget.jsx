import { useState } from 'react'
import { Plus, Target } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { CozyButton, CozyWindow } from '@/components/ui'
import { getGoalProgress, useGoals } from './useGoals'

export function GoalsWidget() {
  const navigate = useNavigate()
  const currentYear = new Date().getFullYear()
  const { goals, completedCount, totalCount, addGoal } = useGoals(currentYear)
  const [adding, setAdding] = useState(false)
  const [draft, setDraft] = useState('')

  const handleQuickAdd = (e) => {
    e.preventDefault()
    if (!draft.trim()) return
    addGoal({ title: draft, goal_year: currentYear })
    setDraft('')
    setAdding(false)
  }

  const visibleGoals = goals.slice(0, 3)

  return (
    <CozyWindow
      title={`Objetivos ${currentYear}`}
      headerTone="butter"
      icon={<Target className="h-4 w-4" />}
      showWindowControls={false}
      headerRight={
        <div className="flex items-center gap-1.5">
          <span className="text-xs font-extrabold text-cozy-cocoa/85">
            {completedCount} / {totalCount}
          </span>
          <button
            type="button"
            onClick={() => setAdding((v) => !v)}
            title="Añadir objetivo rápido"
            aria-label="Añadir objetivo rápido"
            className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-cozy-border/50 bg-cozy-cream text-cozy-cocoa hover:bg-white cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>
      }
      footer={
        <CozyButton size="sm" variant="secondary" onClick={() => navigate('/module/goals')}>
          Ver Metas →
        </CozyButton>
      }
    >
      {adding && (
        <form onSubmit={handleQuickAdd} className="mb-2.5 flex items-center gap-1.5">
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Nuevo objetivo..."
            autoFocus
            className="w-full rounded-xl border border-cozy-border/50 bg-white px-2.5 py-1 text-xs font-semibold text-cozy-cocoa outline-none focus:border-cozy-border"
          />
          <button
            type="submit"
            className="shrink-0 rounded-xl border border-cozy-border bg-cozy-butter px-2.5 py-1 text-xs font-extrabold text-cozy-cocoa cursor-pointer"
          >
            OK
          </button>
        </form>
      )}

      {goals.length === 0 ? (
        <div className="flex min-h-[100px] flex-col items-center justify-center text-center">
          <p className="text-xs font-semibold text-cozy-cocoa-light">
            ¿Qué te gustaría lograr en {currentYear}? Pulsa + para añadir tu primera meta.
          </p>
        </div>
      ) : (
        <ul className="space-y-2">
          {visibleGoals.map((goal) => {
            const pct = getGoalProgress(goal)
            return (
              <li
                key={goal.id}
                onClick={() => navigate('/module/goals')}
                className="rounded-xl border border-cozy-border/20 bg-white/80 p-2 cursor-pointer hover:bg-white transition-colors"
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="truncate text-xs font-extrabold text-cozy-cocoa">
                    {goal.title}
                  </span>
                  <span className="shrink-0 text-[10px] font-extrabold text-cozy-cocoa-light">
                    {pct}%
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-cozy-paper border border-cozy-border/20">
                  <div
                    className="h-full rounded-full bg-cozy-sage-dark transition-all duration-300"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </li>
            )
          })}
          {goals.length > 3 && (
            <li className="text-center text-[11px] font-bold text-cozy-cocoa-light">
              +{goals.length - 3} objetivos más
            </li>
          )}
        </ul>
      )}
    </CozyWindow>
  )
}
