import { useState } from 'react'
import { format } from 'date-fns'
import { Check, CheckSquare, Plus } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import guineaPigsEmpty from '@/assets/guinea-pigs-empty.jpg'
import { CozyButton, CozyWindow } from '@/components/ui'
import { useTasks } from './useTasks'

export function TodayTasksWidget() {
  const navigate = useNavigate()
  const todayStr = format(new Date(), 'yyyy-MM-dd')
  const { tasks, completedCount, totalCount, addTask, toggleTask } = useTasks(todayStr)
  const [adding, setAdding] = useState(false)
  const [draft, setDraft] = useState('')

  const handleQuickAdd = (e) => {
    e.preventDefault()
    if (!draft.trim()) return
    addTask({ title: draft, due_date: todayStr })
    setDraft('')
    setAdding(false)
  }

  const visibleTasks = tasks.slice(0, 4)

  return (
    <CozyWindow
      title="Tareas de Hoy"
      headerTone="sage"
      icon={<CheckSquare className="h-4 w-4" />}
      showWindowControls={false}
      headerRight={
        <div className="flex items-center gap-1.5">
          <span className="text-xs font-extrabold text-cozy-cocoa/85">
            {completedCount} / {totalCount}
          </span>
          <button
            type="button"
            onClick={() => setAdding((v) => !v)}
            title="Añadir tarea rápida"
            aria-label="Añadir tarea rápida"
            className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-cozy-border/50 bg-cozy-cream text-cozy-cocoa hover:bg-white cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>
      }
      footer={
        <CozyButton size="sm" variant="secondary" onClick={() => navigate('/my-day')}>
          Ver todo →
        </CozyButton>
      }
    >
      {adding && (
        <form onSubmit={handleQuickAdd} className="mb-2.5 flex items-center gap-1.5">
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Nueva tarea para hoy..."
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

      {tasks.length === 0 ? (
        <div className="flex flex-col items-center text-center py-1">
          <img
            src={guineaPigsEmpty}
            alt="Dos cobayas descansando"
            className="h-20 w-20 rounded-xl object-cover mix-blend-multiply"
          />
          <p className="mt-1 text-xs font-semibold text-cozy-cocoa-light">
            Nada todavía — pulsa + para planear tu día.
          </p>
        </div>
      ) : (
        <ul className="space-y-1.5">
          {visibleTasks.map((task) => (
            <li key={task.id}>
              <button
                type="button"
                onClick={() => toggleTask(task)}
                className="w-full flex items-center gap-2 rounded-xl border border-cozy-border/20 bg-white/80 px-2.5 py-1.5 text-left transition-colors hover:bg-white cursor-pointer"
              >
                <span
                  className={`inline-flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors ${
                    task.completed
                      ? 'border-cozy-border bg-cozy-sage text-cozy-cocoa'
                      : 'border-cozy-border/50 bg-cozy-cream'
                  }`}
                >
                  {task.completed && <Check className="h-3 w-3 stroke-[3]" />}
                </span>
                <span
                  className={`truncate text-xs font-bold ${
                    task.completed ? 'line-through text-cozy-cocoa-light/70' : 'text-cozy-cocoa'
                  }`}
                >
                  {task.title}
                </span>
              </button>
            </li>
          ))}
          {tasks.length > 4 && (
            <li className="text-center text-[11px] font-bold text-cozy-cocoa-light pt-0.5">
              +{tasks.length - 4} tareas más en Mi Día
            </li>
          )}
        </ul>
      )}
    </CozyWindow>
  )
}
