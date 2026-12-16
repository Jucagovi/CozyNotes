import { useMemo, useState } from 'react'
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameMonth,
  isToday,
  startOfMonth,
  startOfWeek,
  subDays,
  subMonths,
} from 'date-fns'
import { es } from 'date-fns/locale'
import {
  ArrowLeft,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Flame,
  Pencil,
  Plus,
  Trash2,
  Trophy,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import guineaPigsEmpty from '@/assets/guinea-pigs-empty.jpg'
import { CozyBadge, CozyButton, CozyCard, CozyWindow } from '@/components/ui'
import { getHabitIcon, getHabitTone, HABIT_ICONS, HABIT_TONES } from './habitMeta'
import { calculateBestStreak, calculateCurrentStreak, useHabits } from './useHabits'

const WEEKDAYS = ['L', 'M', 'X', 'J', 'V', 'S', 'D']

export function HabitTrackerPage() {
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
    updateHabit,
    deleteHabit,
  } = useHabits()

  const [name, setName] = useState('')
  const [icon, setIcon] = useState('droplets')
  const [tone, setTone] = useState('sage')
  const [editingId, setEditingId] = useState(null)
  const [expandedHabitId, setExpandedHabitId] = useState(null)
  const [calendarMonth, setCalendarMonth] = useState(() => new Date())

  const last7Days = useMemo(() => {
    const today = new Date()
    return Array.from({ length: 7 }, (_, i) => {
      const date = subDays(today, 6 - i)
      return {
        date,
        iso: format(date, 'yyyy-MM-dd'),
        shortDay: format(date, 'EEEEE', { locale: es }).toUpperCase(),
        dayNum: format(date, 'd'),
      }
    })
  }, [])

  const monthDays = useMemo(() => {
    const start = startOfWeek(startOfMonth(calendarMonth), { weekStartsOn: 1 })
    const end = endOfWeek(endOfMonth(calendarMonth), { weekStartsOn: 1 })
    return eachDayOfInterval({ start, end })
  }, [calendarMonth])

  const bestActiveStreak = useMemo(
    () => habits.reduce((max, h) => Math.max(max, calculateCurrentStreak(h.id, logs)), 0),
    [habits, logs],
  )

  const progress = totalHabits > 0 ? Math.round((completedTodayCount / totalHabits) * 100) : 0

  const resetForm = () => {
    setEditingId(null)
    setName('')
    setIcon('droplets')
    setTone('sage')
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!name.trim()) return
    if (editingId) {
      updateHabit(editingId, { name, icon, tone })
    } else {
      addHabit({ name, icon, tone })
    }
    resetForm()
  }

  const startEditing = (habit) => {
    setEditingId(habit.id)
    setName(habit.name)
    setIcon(habit.icon || 'droplets')
    setTone(habit.tone || 'sage')
  }

  const monthLabel = format(calendarMonth, 'MMMM yyyy', { locale: es })
  const monthTitle = monthLabel.charAt(0).toUpperCase() + monthLabel.slice(1)

  return (
    <div className="mx-auto max-w-4xl space-y-4">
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
          <CozyBadge tone="sage">
            Hoy: {completedTodayCount} / {totalHabits}
          </CozyBadge>
          <CozyBadge tone="butter">
            <Flame className="h-3 w-3" /> Racha máx: {bestActiveStreak} d
          </CozyBadge>
        </div>
      </div>

      {/* Tarjeta resumen */}
      <CozyCard className="p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-cozy-border/40 bg-cozy-sage text-cozy-cocoa">
              <Flame className="h-5 w-5" />
            </span>
            <div>
              <h1 className="font-pixel text-base sm:text-lg text-cozy-cocoa leading-tight">
                Habit Tracker
              </h1>
              <p className="text-xs font-bold text-cozy-cocoa-light">
                Construye rutinas suaves, un día a la vez ♡
              </p>
            </div>
          </div>
          <span className="font-pixel text-xl text-cozy-cocoa">{progress}%</span>
        </div>
        <div className="h-3 w-full overflow-hidden rounded-full border border-cozy-border/40 bg-cozy-paper">
          <div
            className="h-full rounded-full bg-cozy-sage-dark transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </CozyCard>

      {/* Ventana de gestión y seguimiento */}
      <CozyWindow
        title={editingId ? 'Editar hábito' : 'Mis Hábitos'}
        headerTone="sage"
        icon={<Flame className="h-4 w-4" />}
      >
        {/* Formulario crear / editar hábito */}
        <form
          onSubmit={handleSubmit}
          className="mb-5 rounded-2xl border-2 border-cozy-border/35 bg-white/85 p-3 space-y-3"
        >
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ej. Beber 2L de agua, Leer 15 min, Pasear..."
              className="flex-1 rounded-xl border border-cozy-border/40 bg-cozy-cream/60 px-3 py-2 text-sm font-semibold text-cozy-cocoa outline-none focus:border-cozy-border"
            />
            <div className="flex gap-1.5">
              {editingId && (
                <CozyButton size="md" variant="secondary" onClick={resetForm}>
                  Cancelar
                </CozyButton>
              )}
              <CozyButton
                type="submit"
                variant="primary"
                size="md"
                icon={<Plus className="h-4 w-4" />}
              >
                {editingId ? 'Guardar' : 'Añadir'}
              </CozyButton>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {HABIT_ICONS.map(({ id, label, Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setIcon(id)}
                  title={label}
                  aria-label={label}
                  className={`inline-flex h-8 w-8 items-center justify-center rounded-xl border-2 cursor-pointer transition-all ${
                    icon === id
                      ? 'border-cozy-border bg-cozy-sage text-cozy-cocoa'
                      : 'border-cozy-border/25 bg-cozy-cream text-cozy-cocoa-light hover:border-cozy-border/60'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5">
              {HABIT_TONES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTone(item.id)}
                  aria-label={item.id}
                  className={`h-6 w-6 rounded-full border-2 cursor-pointer transition-transform ${item.bg} ${
                    tone === item.id ? 'scale-110 border-cozy-border' : 'border-cozy-border/30'
                  }`}
                />
              ))}
            </div>
          </div>
        </form>

        {/* Lista de hábitos */}
        {habits.length === 0 ? (
          <div className="flex flex-col items-center text-center py-8">
            <img
              src={guineaPigsEmpty}
              alt="Dos cobayas descansando"
              className="h-32 w-32 rounded-2xl object-cover mix-blend-multiply mb-2"
            />
            <p className="text-sm font-extrabold text-cozy-cocoa">Aún no tienes hábitos creados</p>
            <p className="text-xs font-semibold text-cozy-cocoa-light mt-1">
              Empieza con 1 o 2 hábitos pequeños que te hagan sentir bien ♡
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {habits.map((habit) => {
              const Icon = getHabitIcon(habit.icon)
              const habitTone = getHabitTone(habit.tone)
              const doneToday = isCompletedOn(habit.id, todayStr)
              const streak = calculateCurrentStreak(habit.id, logs)
              const bestStreak = calculateBestStreak(habit.id, logs)
              const isExpanded = expandedHabitId === habit.id

              return (
                <article
                  key={habit.id}
                  className="rounded-2xl border-2 border-cozy-border/35 bg-white/90 p-3.5 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <button
                        type="button"
                        onClick={() => toggleHabitOn(habit.id, todayStr)}
                        aria-label={doneToday ? 'Desmarcar hoy' : 'Completar hoy'}
                        className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border-2 transition-all cursor-pointer ${
                          doneToday
                            ? `border-cozy-border ${habitTone.bg} text-cozy-cocoa`
                            : 'border-cozy-border/50 bg-cozy-cream text-cozy-cocoa-light hover:bg-cozy-paper'
                        }`}
                      >
                        {doneToday ? <Check className="h-4 w-4 stroke-[3]" /> : <Icon className="h-4 w-4" />}
                      </button>

                      <div className="min-w-0">
                        <h3 className="truncate text-sm font-extrabold text-cozy-cocoa">
                          {habit.name}
                        </h3>
                        <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
                          <CozyBadge tone="butter" className="text-[10px]">
                            <Flame className="h-3 w-3" /> Racha: {streak} d
                          </CozyBadge>
                          <CozyBadge tone="cream" className="text-[10px]">
                            <Trophy className="h-3 w-3" /> Récord: {bestStreak} d
                          </CozyBadge>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setExpandedHabitId(isExpanded ? null : habit.id)}
                        className={`inline-flex h-7 items-center gap-1 rounded-full border px-2.5 text-[11px] font-bold cursor-pointer transition-colors ${
                          isExpanded
                            ? 'border-cozy-border bg-cozy-sage text-cozy-cocoa'
                            : 'border-cozy-border/30 bg-cozy-cream text-cozy-cocoa hover:bg-white'
                        }`}
                      >
                        <Calendar className="h-3 w-3" />
                        <span>Mes</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => startEditing(habit)}
                        title="Editar"
                        aria-label="Editar"
                        className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-cozy-border/30 bg-cozy-cream text-cozy-cocoa hover:bg-white cursor-pointer"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteHabit(habit.id)}
                        title="Eliminar"
                        aria-label="Eliminar"
                        className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-cozy-border/30 bg-cozy-cream text-[#8b3232] hover:bg-white cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Tira rápida de los últimos 7 días */}
                  <div className="grid grid-cols-7 gap-1.5">
                    {last7Days.map((day) => {
                      const checked = isCompletedOn(habit.id, day.iso)
                      return (
                        <button
                          key={day.iso}
                          type="button"
                          onClick={() => toggleHabitOn(habit.id, day.iso)}
                          className={`flex flex-col items-center rounded-xl border py-1.5 text-center transition-all cursor-pointer ${
                            checked
                              ? `border-cozy-border ${habitTone.bg} text-cozy-cocoa shadow-cozy-sm`
                              : 'border-cozy-border/25 bg-cozy-cream/70 text-cozy-cocoa-light hover:bg-cozy-paper'
                          }`}
                        >
                          <span className="text-[10px] font-extrabold">{day.shortDay}</span>
                          <span className="text-xs font-extrabold">{day.dayNum}</span>
                        </button>
                      )
                    })}
                  </div>

                  {/* Calendario mensual desplegable */}
                  {isExpanded && (
                    <div className="mt-2 rounded-2xl border border-cozy-border/30 bg-cozy-cream/80 p-3">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-extrabold text-cozy-cocoa">{monthTitle}</span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setCalendarMonth((m) => subMonths(m, 1))}
                            aria-label="Mes anterior"
                            className="inline-flex h-6 w-6 items-center justify-center rounded border border-cozy-border/40 bg-white text-cozy-cocoa cursor-pointer"
                          >
                            <ChevronLeft className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setCalendarMonth((m) => addMonths(m, 1))}
                            aria-label="Mes siguiente"
                            className="inline-flex h-6 w-6 items-center justify-center rounded border border-cozy-border/40 bg-white text-cozy-cocoa cursor-pointer"
                          >
                            <ChevronRight className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-7 gap-1 text-center mb-1">
                        {WEEKDAYS.map((w) => (
                          <span key={w} className="text-[10px] font-extrabold text-cozy-cocoa-light">
                            {w}
                          </span>
                        ))}
                      </div>

                      <div className="grid grid-cols-7 gap-1">
                        {monthDays.map((day) => {
                          const iso = format(day, 'yyyy-MM-dd')
                          const inMonth = isSameMonth(day, calendarMonth)
                          const checked = isCompletedOn(habit.id, iso)
                          const today = isToday(day)

                          return (
                            <button
                              key={iso}
                              type="button"
                              onClick={() => toggleHabitOn(habit.id, iso)}
                              className={`h-8 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                                checked
                                  ? `${habitTone.bg} border border-cozy-border text-cozy-cocoa`
                                  : today
                                    ? 'bg-cozy-pink-soft border border-cozy-pink text-cozy-cocoa'
                                    : inMonth
                                      ? 'bg-white/80 text-cozy-cocoa hover:bg-cozy-paper'
                                      : 'text-cozy-cocoa-light/35 hover:bg-cozy-paper/50'
                              }`}
                            >
                              {format(day, 'd')}
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  )}
                </article>
              )
            })}
          </div>
        )}
      </CozyWindow>
    </div>
  )
}
