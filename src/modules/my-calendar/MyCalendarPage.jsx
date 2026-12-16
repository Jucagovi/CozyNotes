import { useMemo, useState } from 'react'
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  isToday,
  startOfMonth,
  startOfWeek,
  subMonths,
} from 'date-fns'
import { es } from 'date-fns/locale'
import {
  ArrowLeft,
  Calendar,
  Check,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  Clock,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import guineaPigsEmpty from '@/assets/guinea-pigs-empty.jpg'
import { CozyBadge, CozyButton, CozyWindow } from '@/components/ui'
import { useTasks } from '@/modules/my-day/useTasks'
import { EVENT_TONES, getEventTone, useCalendarEvents } from './useCalendarEvents'

const WEEKDAYS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']

export function MyCalendarPage() {
  const navigate = useNavigate()
  const [currentMonth, setCurrentMonth] = useState(() => new Date())
  const [selectedDay, setSelectedDay] = useState(() => new Date())

  const selectedIso = format(selectedDay, 'yyyy-MM-dd')

  const { events, getEventsForDate, addEvent, updateEvent, deleteEvent } = useCalendarEvents()
  const { allTasks, toggleTask } = useTasks()

  const [editingId, setEditingId] = useState(null)
  const [title, setTitle] = useState('')
  const [eventTime, setEventTime] = useState('')
  const [tone, setTone] = useState('pink')
  const [notes, setNotes] = useState('')

  const monthDays = useMemo(() => {
    const start = startOfWeek(startOfMonth(currentMonth), { weekStartsOn: 1 })
    const end = endOfWeek(endOfMonth(currentMonth), { weekStartsOn: 1 })
    return eachDayOfInterval({ start, end })
  }, [currentMonth])

  const dayEvents = getEventsForDate(selectedIso)
  const dayTasks = allTasks.filter((t) => t.due_date === selectedIso)

  const monthTitleRaw = format(currentMonth, 'MMMM yyyy', { locale: es })
  const monthTitle = monthTitleRaw.charAt(0).toUpperCase() + monthTitleRaw.slice(1)

  const selectedDayRaw = format(selectedDay, "EEEE, d 'de' MMMM", { locale: es })
  const selectedDayHeading = selectedDayRaw.charAt(0).toUpperCase() + selectedDayRaw.slice(1)

  const resetForm = () => {
    setEditingId(null)
    setTitle('')
    setEventTime('')
    setTone('pink')
    setNotes('')
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!title.trim()) return
    if (editingId) {
      updateEvent(editingId, {
        title,
        event_date: selectedIso,
        event_time: eventTime,
        tone,
        notes,
      })
    } else {
      addEvent({
        title,
        event_date: selectedIso,
        event_time: eventTime,
        tone,
        notes,
      })
    }
    resetForm()
  }

  const startEditing = (ev) => {
    setEditingId(ev.id)
    setTitle(ev.title)
    setEventTime(ev.event_time || '')
    setTone(ev.tone || 'pink')
    setNotes(ev.notes || '')
  }

  const goToday = () => {
    const now = new Date()
    setCurrentMonth(now)
    setSelectedDay(now)
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <CozyButton
          size="sm"
          variant="secondary"
          icon={<ArrowLeft className="h-3.5 w-3.5" />}
          onClick={() => navigate('/')}
        >
          Volver al Home
        </CozyButton>

        <div className="flex items-center gap-2">
          <CozyButton size="sm" variant="primary" onClick={goToday}>
            Ir a Hoy
          </CozyButton>
          <CozyBadge tone="pink">{events.length} eventos</CozyBadge>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Calendario mensual completo */}
        <div className="lg:col-span-7">
          <CozyWindow
            title={monthTitle}
            headerTone="pink"
            icon={<Calendar className="h-4 w-4" />}
            headerRight={
              <div className="flex items-center gap-1 mr-1">
                <button
                  type="button"
                  onClick={() => setCurrentMonth((m) => subMonths(m, 1))}
                  aria-label="Mes anterior"
                  className="inline-flex h-6 w-6 items-center justify-center rounded border border-cozy-border/50 bg-cozy-cream text-cozy-cocoa hover:bg-white cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setCurrentMonth((m) => addMonths(m, 1))}
                  aria-label="Mes siguiente"
                  className="inline-flex h-6 w-6 items-center justify-center rounded border border-cozy-border/50 bg-cozy-cream text-cozy-cocoa hover:bg-white cursor-pointer"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            }
          >
            <div className="grid grid-cols-7 gap-1.5 text-center mb-2">
              {WEEKDAYS.map((w) => (
                <span
                  key={w}
                  className="rounded-lg bg-cozy-sage-soft py-1 text-xs font-extrabold text-cozy-cocoa"
                >
                  {w}
                </span>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1.5">
              {monthDays.map((day) => {
                const iso = format(day, 'yyyy-MM-dd')
                const inMonth = isSameMonth(day, currentMonth)
                const today = isToday(day)
                const selected = isSameDay(day, selectedDay)
                const cellEvents = events.filter((e) => e.event_date === iso)
                const cellTasks = allTasks.filter((t) => t.due_date === iso)

                return (
                  <button
                    key={iso}
                    type="button"
                    onClick={() => {
                      setSelectedDay(day)
                      resetForm()
                    }}
                    className={`min-h-[64px] sm:min-h-[82px] flex flex-col items-start justify-start rounded-xl border-2 p-1.5 text-left transition-all cursor-pointer ${
                      selected
                        ? 'border-cozy-border bg-cozy-sage-soft shadow-cozy-sm'
                        : today
                          ? 'border-cozy-pink bg-cozy-pink-soft/70'
                          : inMonth
                            ? 'border-cozy-border/20 bg-white/85 hover:border-cozy-border/60'
                            : 'border-transparent bg-cozy-paper/45 text-cozy-cocoa-light/45'
                    }`}
                  >
                    <span
                      className={`text-xs font-extrabold ${
                        inMonth ? 'text-cozy-cocoa' : 'text-cozy-cocoa-light/50'
                      }`}
                    >
                      {format(day, 'd')}
                    </span>

                    <div className="mt-1 w-full space-y-0.5">
                      {cellEvents.slice(0, 2).map((ev) => (
                        <div
                          key={ev.id}
                          className={`hidden sm:block truncate rounded px-1 py-0.5 text-[10px] font-bold text-cozy-cocoa ${getEventTone(ev.tone).bg}`}
                        >
                          {ev.event_time ? `${ev.event_time} ` : ''}
                          {ev.title}
                        </div>
                      ))}
                      {cellEvents.length > 2 && (
                        <div className="hidden sm:block text-[9px] font-extrabold text-cozy-cocoa-light px-1">
                          +{cellEvents.length - 2} más
                        </div>
                      )}

                      {/* Puntos compactos en móvil + indicador de tareas */}
                      <div className="flex flex-wrap items-center gap-1 pt-0.5">
                        {cellEvents.slice(0, 3).map((ev) => (
                          <span
                            key={ev.id}
                            className={`sm:hidden h-2 w-2 rounded-full border border-cozy-border/40 ${getEventTone(ev.tone).bg}`}
                          />
                        ))}
                        {cellTasks.length > 0 && (
                          <span className="inline-flex items-center gap-0.5 rounded bg-cozy-sage/80 px-1 text-[9px] font-extrabold text-cozy-cocoa">
                            ✓{cellTasks.length}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                )
              })}
            </div>
          </CozyWindow>
        </div>

        {/* Panel detalle del día seleccionado */}
        <div className="lg:col-span-5 space-y-4">
          <CozyWindow
            title={selectedDayHeading}
            headerTone="sage"
            icon={<Calendar className="h-4 w-4" />}
          >
            {/* Formulario crear / editar evento */}
            <form
              onSubmit={handleSubmit}
              className="mb-4 rounded-2xl border-2 border-cozy-border/35 bg-white/85 p-3 space-y-2.5"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-cozy-cocoa">
                  {editingId ? 'Editar evento' : 'Añadir evento para este día'}
                </span>
                {editingId && (
                  <button
                    type="button"
                    onClick={resetForm}
                    className="text-[11px] font-bold text-cozy-cocoa-light underline cursor-pointer"
                  >
                    Cancelar
                  </button>
                )}
              </div>

              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Título del evento..."
                  className="flex-1 rounded-xl border border-cozy-border/40 bg-cozy-cream/60 px-3 py-1.5 text-sm font-bold text-cozy-cocoa outline-none focus:border-cozy-border"
                />
                <input
                  type="time"
                  value={eventTime}
                  onChange={(e) => setEventTime(e.target.value)}
                  className="rounded-xl border border-cozy-border/40 bg-cozy-cream/60 px-2.5 py-1.5 text-sm font-bold text-cozy-cocoa outline-none focus:border-cozy-border"
                />
              </div>

              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Notas o lugar (opcional)"
                className="w-full rounded-xl border border-cozy-border/40 bg-cozy-cream/60 px-3 py-1.5 text-xs font-semibold text-cozy-cocoa outline-none focus:border-cozy-border"
              />

              <div className="flex items-center justify-between gap-2 pt-0.5">
                <div className="flex items-center gap-1.5">
                  {EVENT_TONES.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setTone(item.id)}
                      title={item.label}
                      aria-label={item.label}
                      className={`h-6 w-6 rounded-full border-2 cursor-pointer transition-transform ${item.bg} ${
                        tone === item.id ? 'scale-110 border-cozy-border' : 'border-cozy-border/30'
                      }`}
                    />
                  ))}
                </div>

                <CozyButton
                  type="submit"
                  size="sm"
                  variant="primary"
                  icon={<Plus className="h-3.5 w-3.5" />}
                >
                  {editingId ? 'Guardar' : 'Añadir'}
                </CozyButton>
              </div>
            </form>

            {/* Eventos del día */}
            <div className="space-y-3">
              <div>
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-cozy-cocoa-light mb-2">
                  Eventos ({dayEvents.length})
                </h3>
                {dayEvents.length === 0 ? (
                  <p className="text-xs font-semibold text-cozy-cocoa-light/80 italic">
                    Sin eventos programados para este día.
                  </p>
                ) : (
                  <ul className="space-y-2">
                    {dayEvents.map((ev) => (
                      <li
                        key={ev.id}
                        className={`flex items-start justify-between gap-2 rounded-2xl border border-cozy-border/35 p-2.5 ${getEventTone(ev.tone).soft}`}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            {ev.event_time && (
                              <span className="inline-flex items-center gap-0.5 rounded-full bg-white/80 px-2 py-0.5 text-[10px] font-extrabold text-cozy-cocoa">
                                <Clock className="h-2.5 w-2.5" />
                                {ev.event_time}
                              </span>
                            )}
                            <p className="truncate text-sm font-extrabold text-cozy-cocoa">
                              {ev.title}
                            </p>
                          </div>
                          {ev.notes && (
                            <p className="mt-1 text-xs font-semibold text-cozy-cocoa-light">
                              {ev.notes}
                            </p>
                          )}
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => startEditing(ev)}
                            aria-label="Editar evento"
                            className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-cozy-border/30 bg-white/80 text-cozy-cocoa hover:bg-white cursor-pointer"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteEvent(ev.id)}
                            aria-label="Eliminar evento"
                            className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-cozy-border/30 bg-white/80 text-[#8b3232] hover:bg-white cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Tareas de Mi Día sincronizadas */}
              <div className="border-t border-cozy-border/15 pt-3">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="flex items-center gap-1 text-xs font-extrabold uppercase tracking-wider text-cozy-cocoa-light">
                    <CheckSquare className="h-3.5 w-3.5" />
                    Tareas de Mi Día ({dayTasks.length})
                  </h3>
                  <button
                    type="button"
                    onClick={() => navigate('/my-day')}
                    className="text-[11px] font-bold text-cozy-cocoa underline decoration-dotted cursor-pointer"
                  >
                    Ir a Mi Día
                  </button>
                </div>

                {dayTasks.length === 0 ? (
                  <div className="flex items-center gap-3 rounded-2xl bg-cozy-paper/60 p-2.5">
                    <img
                      src={guineaPigsEmpty}
                      alt="Dos cobayas descansando"
                      className="h-12 w-12 rounded-xl object-cover mix-blend-multiply"
                    />
                    <p className="text-xs font-semibold text-cozy-cocoa-light">
                      Sin tareas para esta fecha.
                    </p>
                  </div>
                ) : (
                  <ul className="space-y-1.5">
                    {dayTasks.map((task) => (
                      <li key={task.id}>
                        <button
                          type="button"
                          onClick={() => toggleTask(task)}
                          className="w-full flex items-center gap-2 rounded-xl border border-cozy-border/25 bg-white/85 px-2.5 py-2 text-left hover:bg-white cursor-pointer"
                        >
                          <span
                            className={`inline-flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                              task.completed
                                ? 'border-cozy-border bg-cozy-sage text-cozy-cocoa'
                                : 'border-cozy-border/50 bg-cozy-cream'
                            }`}
                          >
                            {task.completed && <Check className="h-3 w-3 stroke-[3]" />}
                          </span>
                          <span
                            className={`truncate text-xs font-bold ${
                              task.completed
                                ? 'line-through text-cozy-cocoa-light/70'
                                : 'text-cozy-cocoa'
                            }`}
                          >
                            {task.title}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </CozyWindow>
        </div>
      </div>
    </div>
  )
}
