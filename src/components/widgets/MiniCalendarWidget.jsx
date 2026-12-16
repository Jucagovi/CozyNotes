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
import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { CozyButton, CozyWindow } from '@/components/ui'
import { useCalendarEvents } from '@/modules/my-calendar/useCalendarEvents'
import { useTasks } from '@/modules/my-day/useTasks'

const WEEKDAYS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']

export function MiniCalendarWidget() {
  const navigate = useNavigate()
  const [currentMonth, setCurrentMonth] = useState(() => new Date())
  const [selectedDay, setSelectedDay] = useState(() => new Date())
  const { events } = useCalendarEvents()
  const { allTasks } = useTasks()

  const days = useMemo(() => {
    const start = startOfWeek(startOfMonth(currentMonth), { weekStartsOn: 1 })
    const end = endOfWeek(endOfMonth(currentMonth), { weekStartsOn: 1 })
    return eachDayOfInterval({ start, end })
  }, [currentMonth])

  const selectedIso = format(selectedDay, 'yyyy-MM-dd')
  const dayEvents = events.filter((e) => e.event_date === selectedIso)
  const dayTasks = allTasks.filter((t) => t.due_date === selectedIso)

  const monthTitle = format(currentMonth, 'MMMM yyyy', { locale: es })
  const capitalizedTitle = monthTitle.charAt(0).toUpperCase() + monthTitle.slice(1)

  const summaryText = useMemo(() => {
    const parts = []
    if (dayEvents.length === 1) parts.push(`1 evento (${dayEvents[0].title})`)
    else if (dayEvents.length > 1) parts.push(`${dayEvents.length} eventos`)
    if (dayTasks.length === 1) parts.push('1 tarea')
    else if (dayTasks.length > 1) parts.push(`${dayTasks.length} tareas`)
    return parts.length > 0 ? parts.join(' · ') : 'Nada planificado para este día'
  }, [dayEvents, dayTasks])

  return (
    <CozyWindow
      title={capitalizedTitle}
      headerTone="pink"
      icon={<Calendar className="h-4 w-4" />}
      headerRight={
        <div className="flex items-center gap-1 mr-1">
          <button
            type="button"
            onClick={() => setCurrentMonth((m) => subMonths(m, 1))}
            aria-label="Mes anterior"
            className="inline-flex h-5 w-5 items-center justify-center rounded border border-cozy-border/50 bg-cozy-cream text-cozy-cocoa hover:bg-white cursor-pointer"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setCurrentMonth((m) => addMonths(m, 1))}
            aria-label="Mes siguiente"
            className="inline-flex h-5 w-5 items-center justify-center rounded border border-cozy-border/50 bg-cozy-cream text-cozy-cocoa hover:bg-white cursor-pointer"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      }
      footer={
        <CozyButton size="sm" variant="secondary" onClick={() => navigate('/calendar')}>
          Abrir Calendario →
        </CozyButton>
      }
    >
      <div className="grid grid-cols-7 gap-1 text-center mb-1.5">
        {WEEKDAYS.map((day) => (
          <span
            key={day}
            className="rounded-md bg-cozy-sage-soft py-0.5 text-[10px] font-extrabold text-cozy-cocoa"
          >
            {day}
          </span>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1 text-center">
        {days.map((day) => {
          const iso = format(day, 'yyyy-MM-dd')
          const inMonth = isSameMonth(day, currentMonth)
          const today = isToday(day)
          const selected = isSameDay(day, selectedDay)
          const hasEvent = events.some((e) => e.event_date === iso)
          const hasTask = allTasks.some((t) => t.due_date === iso)

          return (
            <button
              key={iso}
              type="button"
              onClick={() => setSelectedDay(day)}
              className={`relative flex h-8 flex-col items-center justify-center rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                selected
                  ? 'bg-cozy-sage border border-cozy-border text-cozy-cocoa'
                  : today
                    ? 'bg-cozy-pink-soft border border-cozy-pink text-cozy-cocoa'
                    : inMonth
                      ? 'text-cozy-cocoa hover:bg-cozy-paper'
                      : 'text-cozy-cocoa-light/40 hover:bg-cozy-paper/50'
              }`}
            >
              <span className="leading-none">{format(day, 'd')}</span>
              {(hasEvent || hasTask) && (
                <span className="mt-0.5 flex items-center gap-0.5">
                  {hasEvent && <span className="h-1.5 w-1.5 rounded-full bg-cozy-cocoa" />}
                  {hasTask && <span className="h-1.5 w-1.5 rounded-full bg-cozy-sage-dark" />}
                </span>
              )}
            </button>
          )
        })}
      </div>

      <p className="mt-2.5 truncate text-center text-[11px] font-semibold text-cozy-cocoa-light">
        {format(selectedDay, "d 'de' MMM", { locale: es })} · {summaryText}
      </p>
    </CozyWindow>
  )
}
