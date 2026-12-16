import { useMemo, useState } from 'react'
import { addDays, format, parseISO, subDays } from 'date-fns'
import { es } from 'date-fns/locale'
import {
  ArrowLeft,
  BatteryCharging,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Droplets,
  Heart,
  Minus,
  Moon,
  Plus,
  Sparkles,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { CozyBadge, CozyButton, CozyWindow } from '@/components/ui'
import {
  getWellnessMood,
  SELFCARE_OPTIONS,
  useWellness,
  WELLNESS_MOODS,
} from './useWellness'

const WATER_GOAL = 8

export function WellnessPage() {
  const navigate = useNavigate()
  const todayStr = format(new Date(), 'yyyy-MM-dd')
  const [selectedDate, setSelectedDate] = useState(todayStr)
  const { log, allLogs, updateLog, toggleSelfcare } = useWellness(selectedDate)

  const last7Days = useMemo(() => {
    const anchor = parseISO(selectedDate)
    return Array.from({ length: 7 }, (_, i) => {
      const date = subDays(anchor, 6 - i)
      const iso = format(date, 'yyyy-MM-dd')
      const entry = allLogs[iso] || null
      return {
        iso,
        shortDay: format(date, 'EEE', { locale: es }),
        dayNum: format(date, 'd'),
        entry,
      }
    })
  }, [selectedDate, allLogs])

  const weeklyStats = useMemo(() => {
    const recorded = last7Days.map((d) => d.entry).filter(Boolean)
    if (recorded.length === 0) {
      return { avgWater: 0, avgSleep: 0, avgEnergy: 0, daysLogged: 0 }
    }
    const avgWater =
      Math.round(
        (recorded.reduce((sum, r) => sum + (r.water_glasses || 0), 0) / recorded.length) * 10,
      ) / 10
    const avgSleep =
      Math.round(
        (recorded.reduce((sum, r) => sum + (Number(r.sleep_hours) || 0), 0) / recorded.length) *
          10,
      ) / 10
    const avgEnergy =
      Math.round((recorded.reduce((sum, r) => sum + (r.energy || 0), 0) / recorded.length) * 10) /
      10
    return { avgWater, avgSleep, avgEnergy, daysLogged: recorded.length }
  }, [last7Days])

  const dayHeadingRaw = format(parseISO(selectedDate), "EEEE, d 'de' MMMM", { locale: es })
  const dayHeading = dayHeadingRaw.charAt(0).toUpperCase() + dayHeadingRaw.slice(1)

  const handleWaterClick = (glassIndex) => {
    const target = glassIndex + 1
    updateLog({ water_glasses: log.water_glasses === target ? target - 1 : target })
  }

  return (
    <div className="mx-auto max-w-5xl space-y-4">
      {/* Cabecera y selector de día */}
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
            onClick={() =>
              setSelectedDate(format(subDays(parseISO(selectedDate), 1), 'yyyy-MM-dd'))
            }
            aria-label="Día anterior"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </CozyButton>
          <CozyButton
            size="sm"
            variant={selectedDate === todayStr ? 'primary' : 'secondary'}
            onClick={() => setSelectedDate(todayStr)}
          >
            Hoy
          </CozyButton>
          <CozyButton
            size="sm"
            variant="secondary"
            onClick={() =>
              setSelectedDate(format(addDays(parseISO(selectedDate), 1), 'yyyy-MM-dd'))
            }
            aria-label="Día siguiente"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </CozyButton>
          <label className="inline-flex items-center gap-1.5 rounded-full border-2 border-cozy-border bg-cozy-cream px-3 py-1 text-xs font-bold text-cozy-cocoa shadow-cozy-sm">
            <CalendarDays className="h-3.5 w-3.5" />
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => e.target.value && setSelectedDate(e.target.value)}
              className="bg-transparent outline-none cursor-pointer"
            />
          </label>
        </div>
      </div>

      {/* Bloque superior: Agua + Sueño */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Vasos de agua */}
        <CozyWindow
          title={`Hidratación · ${dayHeading}`}
          headerTone="sage"
          icon={<Droplets className="h-4 w-4" />}
          headerRight={
            <CozyBadge tone="cream" className="text-[10px]">
              {log.water_glasses} / {WATER_GOAL} vasos
            </CozyBadge>
          }
        >
          <div className="grid grid-cols-4 sm:grid-cols-8 gap-2 mb-3">
            {Array.from({ length: WATER_GOAL }, (_, i) => {
              const filled = i < log.water_glasses
              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => handleWaterClick(i)}
                  aria-label={`Vaso ${i + 1}`}
                  className={`flex flex-col items-center justify-center rounded-2xl border-2 py-2.5 transition-all cursor-pointer ${
                    filled
                      ? 'border-cozy-border bg-cozy-sage text-cozy-cocoa shadow-cozy-sm scale-[1.03]'
                      : 'border-cozy-border/30 bg-white/80 text-cozy-cocoa-light hover:bg-cozy-sage-soft/60'
                  }`}
                >
                  <Droplets className={`h-5 w-5 ${filled ? 'fill-cozy-cream' : ''}`} />
                  <span className="mt-1 text-[10px] font-extrabold">{i + 1}</span>
                </button>
              )
            })}
          </div>

          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-cozy-cocoa-light">
              {log.water_glasses >= WATER_GOAL
                ? '¡Objetivo de agua cumplido! ♡'
                : `Te faltan ${WATER_GOAL - log.water_glasses} vasos para tu meta.`}
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => updateLog({ water_glasses: Math.max(0, log.water_glasses - 1) })}
                aria-label="Restar vaso"
                className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-cozy-border/40 bg-cozy-cream text-cozy-cocoa cursor-pointer"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => updateLog({ water_glasses: log.water_glasses + 1 })}
                aria-label="Sumar vaso"
                className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-cozy-border/40 bg-cozy-sage text-cozy-cocoa cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </CozyWindow>

        {/* Horas de sueño */}
        <CozyWindow
          title="Descanso y Sueño"
          headerTone="lavender"
          icon={<Moon className="h-4 w-4" />}
          headerRight={
            <span className="font-pixel text-sm text-cozy-cocoa mr-1">{log.sleep_hours} h</span>
          }
        >
          <div className="space-y-3 py-1">
            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() =>
                  updateLog({ sleep_hours: Math.max(0, Number(log.sleep_hours) - 0.5) })
                }
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border-2 border-cozy-border/50 bg-cozy-cream text-cozy-cocoa hover:bg-white cursor-pointer"
                aria-label="Restar media hora"
              >
                <Minus className="h-4 w-4" />
              </button>

              <div className="flex-1 text-center">
                <input
                  type="range"
                  min={0}
                  max={14}
                  step={0.5}
                  value={log.sleep_hours}
                  onChange={(e) => updateLog({ sleep_hours: Number(e.target.value) })}
                  className="w-full accent-cozy-cocoa cursor-pointer"
                />
                <div className="flex justify-between text-[10px] font-bold text-cozy-cocoa-light px-1">
                  <span>0h</span>
                  <span>7h</span>
                  <span>8h</span>
                  <span>14h</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  updateLog({ sleep_hours: Math.min(14, Number(log.sleep_hours) + 0.5) })
                }
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border-2 border-cozy-border/50 bg-cozy-lavender text-cozy-cocoa hover:bg-cozy-lavender/80 cursor-pointer"
                aria-label="Sumar media hora"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <p className="text-center text-xs font-bold text-cozy-cocoa-light">
              {log.sleep_hours >= 7 && log.sleep_hours <= 9
                ? 'Descanso reparador ideal ✨'
                : log.sleep_hours < 7
                  ? 'Intenta regalarte un descanso extra hoy 🌙'
                  : 'Día de sueño profundo y recarga ♡'}
            </p>
          </div>
        </CozyWindow>
      </div>

      {/* Ánimo, Energía y Autocuidado */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <CozyWindow title="Ánimo y Energía" headerTone="pink" icon={<Heart className="h-4 w-4" />}>
          <div className="space-y-4">
            <div>
              <p className="text-xs font-extrabold text-cozy-cocoa-light mb-2">Estado de ánimo</p>
              <div className="grid grid-cols-5 gap-1.5">
                {WELLNESS_MOODS.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => updateLog({ mood: m.id })}
                    className={`flex flex-col items-center rounded-2xl border-2 py-2 px-1 transition-all cursor-pointer ${
                      log.mood === m.id
                        ? 'border-cozy-border bg-cozy-pink-soft scale-105 shadow-cozy-sm'
                        : 'border-cozy-border/25 bg-white/80 hover:bg-cozy-paper'
                    }`}
                  >
                    <span className="text-xl leading-none">{m.emoji}</span>
                    <span className="mt-1 text-[10px] font-extrabold text-cozy-cocoa truncate w-full text-center">
                      {m.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <p className="flex items-center gap-1 text-xs font-extrabold text-cozy-cocoa-light">
                  <BatteryCharging className="h-3.5 w-3.5" />
                  Nivel de energía
                </p>
                <span className="text-xs font-extrabold text-cozy-cocoa">{log.energy} / 5</span>
              </div>
              <div className="grid grid-cols-5 gap-2">
                {[1, 2, 3, 4, 5].map((level) => (
                  <button
                    key={level}
                    type="button"
                    onClick={() => updateLog({ energy: level })}
                    className={`h-9 rounded-xl border-2 text-xs font-extrabold transition-all cursor-pointer ${
                      level <= log.energy
                        ? 'border-cozy-border bg-cozy-butter text-cozy-cocoa shadow-cozy-sm'
                        : 'border-cozy-border/25 bg-white/75 text-cozy-cocoa-light hover:bg-cozy-paper'
                    }`}
                  >
                    {level}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </CozyWindow>

        <CozyWindow
          title="Autocuidado y Notas"
          headerTone="peach"
          icon={<Sparkles className="h-4 w-4" />}
        >
          <div className="space-y-3">
            <div className="flex flex-wrap gap-1.5">
              {SELFCARE_OPTIONS.map((item) => {
                const active = (log.selfcare_items || []).includes(item)
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => toggleSelfcare(item)}
                    className={`inline-flex items-center gap-1 rounded-full border-2 px-2.5 py-1 text-xs font-bold transition-all cursor-pointer ${
                      active
                        ? 'border-cozy-border bg-cozy-sage text-cozy-cocoa shadow-cozy-sm'
                        : 'border-cozy-border/25 bg-white/80 text-cozy-cocoa-light hover:bg-cozy-paper'
                    }`}
                  >
                    {active && <Check className="h-3 w-3 stroke-[3]" />}
                    <span>{item}</span>
                  </button>
                )
              })}
            </div>

            <textarea
              rows={3}
              value={log.notes}
              onChange={(e) => updateLog({ notes: e.target.value })}
              placeholder="Notas de autocuidado: ¿qué te hizo sentir bien hoy?"
              className="w-full resize-none rounded-xl border border-cozy-border/35 bg-white/90 px-3 py-2 text-xs font-semibold text-cozy-cocoa outline-none focus:border-cozy-border"
            />
          </div>
        </CozyWindow>
      </div>

      {/* Resumen semanal de tendencias */}
      <CozyWindow
        title="Resumen de los Últimos 7 Días"
        headerTone="butter"
        icon={<Heart className="h-4 w-4" />}
        headerRight={
          <div className="flex flex-wrap items-center gap-1.5 mr-1">
            <CozyBadge tone="sage" className="text-[10px]">
              Media agua: {weeklyStats.avgWater}
            </CozyBadge>
            <CozyBadge tone="lavender" className="text-[10px]">
              Media sueño: {weeklyStats.avgSleep}h
            </CozyBadge>
            <CozyBadge tone="butter" className="text-[10px]">
              Energía: {weeklyStats.avgEnergy}/5
            </CozyBadge>
          </div>
        }
      >
        <div className="grid grid-cols-7 gap-2 items-end">
          {last7Days.map(({ iso, shortDay, dayNum, entry }) => {
            const water = entry?.water_glasses || 0
            const barPct = Math.min(100, Math.round((water / WATER_GOAL) * 100))
            const moodMeta = entry ? getWellnessMood(entry.mood) : null

            return (
              <button
                key={iso}
                type="button"
                onClick={() => setSelectedDate(iso)}
                className={`flex flex-col items-center rounded-2xl border p-2 transition-colors cursor-pointer ${
                  iso === selectedDate
                    ? 'border-cozy-border bg-cozy-sage-soft'
                    : 'border-cozy-border/20 bg-white/75 hover:bg-cozy-paper/70'
                }`}
              >
                <span className="text-base h-6">{moodMeta ? moodMeta.emoji : '·'}</span>
                <div className="my-1.5 flex h-16 w-4 items-end overflow-hidden rounded-full border border-cozy-border/30 bg-cozy-paper">
                  <div
                    className="w-full rounded-full bg-cozy-sage-dark transition-all duration-300"
                    style={{ height: `${barPct}%` }}
                  />
                </div>
                <span className="text-[10px] font-extrabold text-cozy-cocoa">
                  {entry ? `${entry.sleep_hours}h` : '–'}
                </span>
                <span className="text-[10px] font-bold uppercase text-cozy-cocoa-light">
                  {shortDay} {dayNum}
                </span>
              </button>
            )
          })}
        </div>
      </CozyWindow>
    </div>
  )
}
