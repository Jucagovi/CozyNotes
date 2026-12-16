import { useMemo, useState } from 'react'
import {
  addDays,
  addWeeks,
  format,
  isToday,
  startOfWeek,
  subWeeks,
} from 'date-fns'
import { es } from 'date-fns/locale'
import {
  ArrowLeft,
  CalendarRange,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { CozyBadge, CozyButton, CozyWindow } from '@/components/ui'
import { getEventTone, useCalendarEvents } from '@/modules/my-calendar/useCalendarEvents'
import { useTasks } from '@/modules/my-day/useTasks'
import { useWeeklyFocus } from './useWeeklyFocus'

export function MyWeekPage() {
  const navigate = useNavigate()
  const [weekAnchor, setWeekAnchor] = useState(() => startOfWeek(new Date(), { weekStartsOn: 1 }))
  const [addingDate, setAddingDate] = useState(null)
  const [draftTitle, setDraftTitle] = useState('')
  const [dragOverDate, setDragOverDate] = useState(null)

  const weekStartIso = format(weekAnchor, 'yyyy-MM-dd')
  const { focus, notes, updateWeekly } = useWeeklyFocus(weekStartIso)
  const { allTasks, addTask, updateTask, toggleTask, deleteTask } = useTasks()
  const { events } = useCalendarEvents()

  const weekDays = useMemo(
    () =>
      Array.from({ length: 7 }, (_, i) => {
        const date = addDays(weekAnchor, i)
        return {
          date,
          iso: format(date, 'yyyy-MM-dd'),
          dayName: format(date, 'EEE', { locale: es }),
          dayNum: format(date, 'd'),
          isToday: isToday(date),
        }
      }),
    [weekAnchor],
  )

  const weekEnd = weekDays[6].date
  const weekRangeLabel = `${format(weekAnchor, 'd MMM', { locale: es })} – ${format(weekEnd, 'd MMM yyyy', { locale: es })}`

  const weekIsoSet = useMemo(() => new Set(weekDays.map((d) => d.iso)), [weekDays])
  const weekTasks = allTasks.filter((t) => weekIsoSet.has(t.due_date))
  const completedWeekTasks = weekTasks.filter((t) => t.completed).length

  const handleQuickAdd = (e, iso) => {
    e.preventDefault()
    if (!draftTitle.trim()) return
    addTask({ title: draftTitle, due_date: iso })
    setDraftTitle('')
    setAddingDate(null)
  }

  const moveTaskByOffset = (task, dayIndex, delta) => {
    const targetIndex = dayIndex + delta
    if (targetIndex < 0 || targetIndex > 6) return
    updateTask(task.id, { due_date: weekDays[targetIndex].iso })
  }

  const handleDropOnDay = (e, targetIso) => {
    e.preventDefault()
    setDragOverDate(null)
    const taskId = e.dataTransfer.getData('text/plain')
    if (taskId) {
      updateTask(taskId, { due_date: targetIso })
    }
  }

  return (
    <div className="space-y-4">
      {/* Cabecera y navegación semanal */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <CozyButton
          size="sm"
          variant="secondary"
          icon={<ArrowLeft className="h-3.5 w-3.5" />}
          onClick={() => navigate('/')}
        >
          Volver al Home
        </CozyButton>

        <div className="flex flex-wrap items-center gap-1.5">
          <CozyButton
            size="sm"
            variant="secondary"
            onClick={() => setWeekAnchor((w) => subWeeks(w, 1))}
            aria-label="Semana anterior"
          >
            <ChevronLeft className="h-4 w-4" />
          </CozyButton>
          <CozyButton
            size="sm"
            variant="primary"
            onClick={() => setWeekAnchor(startOfWeek(new Date(), { weekStartsOn: 1 }))}
          >
            Esta semana
          </CozyButton>
          <CozyButton
            size="sm"
            variant="secondary"
            onClick={() => setWeekAnchor((w) => addWeeks(w, 1))}
            aria-label="Semana siguiente"
          >
            <ChevronRight className="h-4 w-4" />
          </CozyButton>
          <CozyBadge tone="peach">{weekRangeLabel}</CozyBadge>
          <CozyBadge tone="sage">
            {completedWeekTasks} / {weekTasks.length} tareas
          </CozyBadge>
        </div>
      </div>

      {/* Foco y notas de la semana */}
      <CozyWindow
        title="Foco y Notas de la Semana"
        headerTone="peach"
        icon={<Sparkles className="h-4 w-4" />}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <label className="block text-xs font-extrabold text-cozy-cocoa">
            Prioridad principal de esta semana
            <input
              type="text"
              value={focus}
              onChange={(e) => updateWeekly({ focus: e.target.value })}
              placeholder="Ej. Terminar proyecto, descansar más, ordenar el escritorio..."
              className="mt-1 w-full rounded-xl border border-cozy-border/40 bg-white/85 px-3 py-2 text-sm font-bold text-cozy-cocoa outline-none focus:border-cozy-border"
            />
          </label>

          <label className="block text-xs font-extrabold text-cozy-cocoa">
            Notas semanales
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => updateWeekly({ notes: e.target.value })}
              placeholder="Recordatorios generales o intenciones de la semana..."
              className="mt-1 w-full resize-none rounded-xl border border-cozy-border/40 bg-white/85 px-3 py-1.5 text-xs font-semibold text-cozy-cocoa outline-none focus:border-cozy-border"
            />
          </label>
        </div>
      </CozyWindow>

      {/* Tablero de 7 días */}
      <CozyWindow
        title={`Mi Semana · ${weekRangeLabel}`}
        headerTone="sage"
        icon={<CalendarRange className="h-4 w-4" />}
        headerRight={
          <span className="hidden md:inline text-[11px] font-bold text-cozy-cocoa/75 mr-1">
            Arrastra tareas entre días o usa las flechas
          </span>
        }
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-2.5">
          {weekDays.map((day, dayIndex) => {
            const dayTasks = allTasks.filter((t) => t.due_date === day.iso)
            const dayEvents = events.filter((e) => e.event_date === day.iso)
            const isOver = dragOverDate === day.iso

            return (
              <div
                key={day.iso}
                onDragOver={(e) => {
                  e.preventDefault()
                  setDragOverDate(day.iso)
                }}
                onDragLeave={() => setDragOverDate(null)}
                onDrop={(e) => handleDropOnDay(e, day.iso)}
                className={`flex flex-col rounded-2xl border-2 p-2.5 min-h-[220px] transition-all ${
                  isOver
                    ? 'border-cozy-border bg-cozy-sage-soft scale-[1.01]'
                    : day.isToday
                      ? 'border-cozy-border bg-cozy-pink-soft/55'
                      : 'border-cozy-border/30 bg-white/80'
                }`}
              >
                {/* Cabecera del día */}
                <div className="flex items-center justify-between gap-1 border-b border-cozy-border/15 pb-1.5 mb-2">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-extrabold uppercase text-cozy-cocoa-light">
                      {day.dayName}
                    </span>
                    <span
                      className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-extrabold ${
                        day.isToday
                          ? 'bg-cozy-sage border border-cozy-border text-cozy-cocoa'
                          : 'text-cozy-cocoa'
                      }`}
                    >
                      {day.dayNum}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setAddingDate(addingDate === day.iso ? null : day.iso)
                      setDraftTitle('')
                    }}
                    title="Añadir tarea"
                    aria-label={`Añadir tarea el ${day.dayName} ${day.dayNum}`}
                    className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-cozy-border/40 bg-cozy-cream text-cozy-cocoa hover:bg-white cursor-pointer"
                  >
                    <Plus className="h-3 w-3" />
                  </button>
                </div>

                {/* Formulario rápido inline */}
                {addingDate === day.iso && (
                  <form onSubmit={(e) => handleQuickAdd(e, day.iso)} className="mb-2 flex gap-1">
                    <input
                      type="text"
                      value={draftTitle}
                      onChange={(e) => setDraftTitle(e.target.value)}
                      placeholder="Nueva tarea..."
                      autoFocus
                      className="min-w-0 flex-1 rounded-lg border border-cozy-border/50 bg-white px-2 py-1 text-[11px] font-semibold text-cozy-cocoa outline-none"
                    />
                    <button
                      type="submit"
                      className="rounded-lg border border-cozy-border bg-cozy-sage px-1.5 text-[10px] font-extrabold text-cozy-cocoa cursor-pointer"
                    >
                      OK
                    </button>
                  </form>
                )}

                {/* Eventos del día */}
                {dayEvents.length > 0 && (
                  <div className="space-y-1 mb-2">
                    {dayEvents.map((ev) => (
                      <div
                        key={ev.id}
                        className={`rounded-lg border border-cozy-border/25 px-2 py-1 text-[11px] font-bold text-cozy-cocoa ${getEventTone(ev.tone).soft}`}
                      >
                        <div className="flex items-center gap-1 truncate">
                          {ev.event_time && (
                            <span className="inline-flex items-center gap-0.5 text-[10px] opacity-80">
                              <Clock className="h-2.5 w-2.5" />
                              {ev.event_time}
                            </span>
                          )}
                          <span className="truncate">{ev.title}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Tareas del día */}
                <div className="flex-1 space-y-1.5">
                  {dayTasks.length === 0 && dayEvents.length === 0 ? (
                    <p className="text-center text-[11px] font-semibold text-cozy-cocoa-light/60 pt-6">
                      Día libre ♡
                    </p>
                  ) : (
                    dayTasks.map((task) => (
                      <div
                        key={task.id}
                        draggable
                        onDragStart={(e) => e.dataTransfer.setData('text/plain', task.id)}
                        className={`group rounded-xl border p-2 text-xs transition-colors cursor-grab active:cursor-grabbing ${
                          task.completed
                            ? 'border-cozy-border/15 bg-cozy-paper/60'
                            : 'border-cozy-border/30 bg-cozy-cream/90 hover:border-cozy-border/70'
                        }`}
                      >
                        <div className="flex items-start gap-1.5">
                          <button
                            type="button"
                            onClick={() => toggleTask(task)}
                            className={`mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded border cursor-pointer ${
                              task.completed
                                ? 'border-cozy-border bg-cozy-sage text-cozy-cocoa'
                                : 'border-cozy-border/50 bg-white'
                            }`}
                          >
                            {task.completed && <Check className="h-3 w-3 stroke-[3]" />}
                          </button>
                          <span
                            className={`flex-1 font-bold leading-snug wrap-break-word ${
                              task.completed
                                ? 'line-through text-cozy-cocoa-light/70'
                                : 'text-cozy-cocoa'
                            }`}
                          >
                            {task.title}
                          </span>
                        </div>

                        <div className="mt-1.5 flex items-center justify-between pt-1 border-t border-cozy-border/10">
                          <div className="flex items-center gap-0.5">
                            <button
                              type="button"
                              disabled={dayIndex === 0}
                              onClick={() => moveTaskByOffset(task, dayIndex, -1)}
                              title="Mover al día anterior"
                              aria-label="Mover al día anterior"
                              className="inline-flex h-5 w-5 items-center justify-center rounded border border-cozy-border/25 bg-white text-cozy-cocoa disabled:opacity-30 cursor-pointer"
                            >
                              <ChevronLeft className="h-3 w-3" />
                            </button>
                            <button
                              type="button"
                              disabled={dayIndex === 6}
                              onClick={() => moveTaskByOffset(task, dayIndex, 1)}
                              title="Mover al día siguiente"
                              aria-label="Mover al día siguiente"
                              className="inline-flex h-5 w-5 items-center justify-center rounded border border-cozy-border/25 bg-white text-cozy-cocoa disabled:opacity-30 cursor-pointer"
                            >
                              <ChevronRight className="h-3 w-3" />
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() => deleteTask(task.id)}
                            title="Eliminar"
                            aria-label="Eliminar"
                            className="inline-flex h-5 w-5 items-center justify-center rounded text-[#8b3232]/75 hover:text-[#8b3232] cursor-pointer"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </CozyWindow>
    </div>
  )
}
