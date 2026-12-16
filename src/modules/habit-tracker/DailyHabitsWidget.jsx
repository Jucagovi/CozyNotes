import { useState } from 'react'
import { Check, Flame, Plus } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { CozyButton, CozyWindow } from '@/components/ui'
import { getHabitIcon, getHabitTone } from './habitMeta'
import { calculateCurrentStreak, useHabits } from './useHabits'

export function DailyHabitsWidget() {
  const navigate = useNavigate()
  const {
    habits,
    logs,
    todayStr,
    completedTodayCount,
    totalHabits,
    isCompletedOn,
    toggleHabitOn,
    addHabit,
  } = useHabits()
  const [adding, setAdding] = useState(false)
  const [draft, setDraft] = useState('')

  const handleQuickAdd = (e) => {
    e.preventDefault()
    if (!draft.trim()) return
    addHabit({ name: draft })
    setDraft('')
    setAdding(false)
  }

  const visibleHabits = habits.slice(0, 4)

  return (
    <CozyWindow
      title="Hábitos Diarios"
      headerTone="sage"
      icon={<Flame className="h-4 w-4" />}
      showWindowControls={false}
      headerRight={
        <div className="flex items-center gap-1.5">
          <span className="text-xs font-extrabold text-cozy-cocoa/85">
            {completedTodayCount} / {totalHabits}
          </span>
          <button
            type="button"
            onClick={() => setAdding((v) => !v)}
            title="Añadir hábito rápido"
            aria-label="Añadir hábito rápido"
            className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-cozy-border/50 bg-cozy-cream text-cozy-cocoa hover:bg-white cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>
      }
      footer={
        <CozyButton
          size="sm"
          variant="secondary"
          onClick={() => navigate('/module/habit-tracker')}
        >
          Ver Hábitos →
        </CozyButton>
      }
    >
      {adding && (
        <form onSubmit={handleQuickAdd} className="mb-2.5 flex items-center gap-1.5">
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Nuevo hábito diario..."
            autoFocus
            className="w-full rounded-xl border border-cozy-border/50 bg-white px-2.5 py-1 text-xs font-semibold text-cozy-cocoa outline-none focus:border-cozy-border"
          />
          <button
            type="submit"
            className="shrink-0 rounded-xl border border-cozy-border bg-cozy-sage px-2.5 py-1 text-xs font-extrabold text-cozy-cocoa cursor-pointer"
          >
            OK
          </button>
        </form>
      )}

      {habits.length === 0 ? (
        <div className="flex min-h-[100px] flex-col items-center justify-center text-center">
          <p className="text-xs font-semibold text-cozy-cocoa-light">
            Pulsa + para crear tu primer hábito diario ♡
          </p>
        </div>
      ) : (
        <ul className="space-y-1.5">
          {visibleHabits.map((habit) => {
            const done = isCompletedOn(habit.id, todayStr)
            const streak = calculateCurrentStreak(habit.id, logs)
            const Icon = getHabitIcon(habit.icon)
            const tone = getHabitTone(habit.tone)

            return (
              <li key={habit.id}>
                <button
                  type="button"
                  onClick={() => toggleHabitOn(habit.id, todayStr)}
                  className="w-full flex items-center justify-between gap-2 rounded-xl border border-cozy-border/20 bg-white/80 px-2.5 py-1.5 text-left transition-colors hover:bg-white cursor-pointer"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={`inline-flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors ${
                        done
                          ? `border-cozy-border ${tone.bg} text-cozy-cocoa`
                          : 'border-cozy-border/50 bg-cozy-cream'
                      }`}
                    >
                      {done && <Check className="h-3 w-3 stroke-[3]" />}
                    </span>
                    <Icon className="h-3.5 w-3.5 shrink-0 text-cozy-cocoa-light" />
                    <span
                      className={`truncate text-xs font-bold ${
                        done ? 'text-cozy-cocoa-light line-through' : 'text-cozy-cocoa'
                      }`}
                    >
                      {habit.name}
                    </span>
                  </div>

                  {streak > 0 && (
                    <span className="shrink-0 inline-flex items-center gap-0.5 rounded-full bg-cozy-butter/70 px-1.5 py-0.5 text-[10px] font-extrabold text-cozy-cocoa">
                      <Flame className="h-2.5 w-2.5" />
                      {streak}
                    </span>
                  )}
                </button>
              </li>
            )
          })}

          {habits.length > 4 && (
            <li className="text-center text-[11px] font-bold text-cozy-cocoa-light pt-0.5">
              +{habits.length - 4} hábitos más
            </li>
          )}
        </ul>
      )}
    </CozyWindow>
  )
}
