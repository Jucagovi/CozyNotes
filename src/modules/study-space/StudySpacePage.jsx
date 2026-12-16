import { useEffect, useRef, useState } from 'react'
import { format, parseISO } from 'date-fns'
import { es } from 'date-fns/locale'
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Clock,
  Lightbulb,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Trash2,
  Volume2,
  VolumeX,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import guineaPigsClock from '@/assets/guinea-pigs-clock.jpg'
import { CozyBadge, CozyButton, CozyWindow } from '@/components/ui'
import { useStudySpace } from './useStudySpace'

const PRESETS = [
  { id: 'focus', label: 'Enfoque', defaultMinutes: 25, tone: 'butter' },
  { id: 'short', label: 'Descanso corto', defaultMinutes: 5, tone: 'sage' },
  { id: 'long', label: 'Descanso largo', defaultMinutes: 15, tone: 'lavender' },
]

function playGentleChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext
    if (!AudioCtx) return
    const ctx = new AudioCtx()
    const notes = [523.25, 659.25, 783.99]
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.value = freq
      gain.gain.setValueAtTime(0.001, ctx.currentTime + i * 0.14)
      gain.gain.exponentialRampToValueAtTime(0.12, ctx.currentTime + i * 0.14 + 0.03)
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.14 + 0.45)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(ctx.currentTime + i * 0.14)
      osc.stop(ctx.currentTime + i * 0.14 + 0.46)
    })
  } catch {
    // ignore audio errors
  }
}

function formatTimer(totalSeconds) {
  const mins = Math.floor(totalSeconds / 60)
  const secs = totalSeconds % 60
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
}

export function StudySpacePage() {
  const navigate = useNavigate()
  const {
    sessions,
    studyTasks,
    todayMinutes,
    totalMinutes,
    addSession,
    deleteSession,
    addStudyTask,
    toggleStudyTask,
    deleteStudyTask,
    clearCompletedTasks,
  } = useStudySpace()

  const [mode, setMode] = useState('focus')
  const [durations, setDurations] = useState({ focus: 25, short: 5, long: 15 })
  const [secondsLeft, setSecondsLeft] = useState(25 * 60)
  const [running, setRunning] = useState(false)
  const [soundOn, setSoundOn] = useState(true)
  const [topic, setTopic] = useState('')
  const [taskDraft, setTaskDraft] = useState('')
  const [statusMsg, setStatusMsg] = useState('')

  const topicRef = useRef(topic)
  topicRef.current = topic

  useEffect(() => {
    if (!running) return
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false)
          if (soundOn) playGentleChime()
          if (mode === 'focus') {
            addSession({ topic: topicRef.current, duration_minutes: durations.focus })
            setStatusMsg('¡Bloque completado y guardado en tu historial! ♡')
          } else {
            setStatusMsg('¡Descanso terminado! Lista para el siguiente bloque ✨')
          }
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => window.clearInterval(id)
  }, [running, soundOn, mode, durations.focus, addSession])

  const selectMode = (nextMode) => {
    setRunning(false)
    setStatusMsg('')
    setMode(nextMode)
    setSecondsLeft(durations[nextMode] * 60)
  }

  const updateDuration = (nextMins) => {
    const clean = Math.max(1, Math.min(120, Number(nextMins) || 1))
    setDurations((prev) => ({ ...prev, [mode]: clean }))
    setRunning(false)
    setSecondsLeft(clean * 60)
  }

  const handleReset = () => {
    setRunning(false)
    setStatusMsg('')
    setSecondsLeft(durations[mode] * 60)
  }

  const handleSaveManual = () => {
    const elapsedMins = Math.max(
      1,
      Math.round((durations[mode] * 60 - secondsLeft) / 60) || durations.focus,
    )
    addSession({ topic, duration_minutes: elapsedMins })
    setStatusMsg(`Sesión de ${elapsedMins} min guardada en tu historial ♡`)
    setRunning(false)
    setSecondsLeft(durations[mode] * 60)
  }

  const handleAddTask = (e) => {
    e.preventDefault()
    if (!taskDraft.trim()) return
    addStudyTask(taskDraft)
    setTaskDraft('')
  }

  const totalSecsForMode = durations[mode] * 60
  const progressPct =
    totalSecsForMode > 0
      ? Math.round(((totalSecsForMode - secondsLeft) / totalSecsForMode) * 100)
      : 0

  return (
    <div className="mx-auto max-w-5xl space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <CozyButton
          size="sm"
          variant="secondary"
          icon={<ArrowLeft className="h-3.5 w-3.5" />}
          onClick={() => navigate('/')}
        >
          Volver al Home
        </CozyButton>

        <div className="flex flex-wrap items-center gap-2">
          <CozyBadge tone="butter">
            <Clock className="h-3 w-3" /> Hoy: {todayMinutes} min
          </CozyBadge>
          <CozyBadge tone="sage">Total: {totalMinutes} min</CozyBadge>
          <CozyButton
            size="sm"
            variant="secondary"
            icon={soundOn ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
            onClick={() => setSoundOn((s) => !s)}
          >
            {soundOn ? 'Sonido ON' : 'Silencio'}
          </CozyButton>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Temporizador Pomodoro Cozy */}
        <div className="lg:col-span-6">
          <CozyWindow
            title="Temporizador Pomodoro Cozy"
            headerTone="butter"
            icon={<Lightbulb className="h-4 w-4" />}
          >
            {/* Selector de modo */}
            <div className="grid grid-cols-3 gap-1.5 mb-4">
              {PRESETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => selectMode(p.id)}
                  className={`rounded-xl border-2 py-1.5 px-2 text-xs font-extrabold cursor-pointer transition-all ${
                    mode === p.id
                      ? 'border-cozy-border bg-cozy-sage text-cozy-cocoa shadow-cozy-sm'
                      : 'border-cozy-border/25 bg-white/80 text-cozy-cocoa-light hover:bg-cozy-paper'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>

            {/* Pantalla retro con las dos cobayas */}
            <div className="rounded-3xl border-2 border-cozy-border bg-cozy-paper p-3 shadow-cozy-sm mb-4">
              <div className="relative aspect-16/10 w-full overflow-hidden rounded-2xl border-2 border-cozy-border bg-cozy-forest">
                <img
                  src={guineaPigsClock}
                  alt="Dos cobayas acompañándote mientras estudias"
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-x-0 top-4 flex flex-col items-center text-cozy-cream drop-shadow">
                  <span className="font-pixel text-4xl sm:text-5xl tracking-wider leading-none">
                    {formatTimer(secondsLeft)}
                  </span>
                  <span className="mt-1.5 text-xs font-bold uppercase tracking-widest text-cozy-butter">
                    {running
                      ? mode === 'focus'
                        ? 'Enfocada ✨'
                        : 'Descansando 🌿'
                      : 'Lista para empezar'}
                  </span>
                </div>
              </div>

              <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full border border-cozy-border/30 bg-cozy-cream">
                <div
                  className="h-full rounded-full bg-cozy-sage-dark transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>

            {/* Tema y duración configurable */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mb-3">
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="Tema de estudio (ej. Inglés, Tema 3...)"
                className="sm:col-span-2 rounded-xl border border-cozy-border/40 bg-white/90 px-3 py-1.5 text-sm font-semibold text-cozy-cocoa outline-none focus:border-cozy-border"
              />
              <label className="flex items-center justify-between gap-1 rounded-xl border border-cozy-border/40 bg-white/90 px-2.5 py-1.5 text-xs font-bold text-cozy-cocoa">
                <span>Min:</span>
                <input
                  type="number"
                  min={1}
                  max={120}
                  value={durations[mode]}
                  onChange={(e) => updateDuration(e.target.value)}
                  className="w-12 bg-transparent text-right font-extrabold outline-none"
                />
              </label>
            </div>

            {statusMsg && (
              <div className="mb-3 rounded-xl border border-cozy-sage-dark bg-cozy-sage-soft px-3 py-2 text-xs font-bold text-cozy-forest text-center">
                {statusMsg}
              </div>
            )}

            {/* Controles */}
            <div className="flex flex-wrap items-center justify-center gap-2">
              <CozyButton
                variant="primary"
                size="md"
                icon={running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                onClick={() => {
                  setStatusMsg('')
                  if (secondsLeft === 0) setSecondsLeft(durations[mode] * 60)
                  setRunning((r) => !r)
                }}
              >
                {running ? 'Pausar' : 'Iniciar'}
              </CozyButton>

              <CozyButton
                variant="secondary"
                size="md"
                icon={<RotateCcw className="h-4 w-4" />}
                onClick={handleReset}
              >
                Reiniciar
              </CozyButton>

              {mode === 'focus' && (
                <CozyButton
                  variant="pink"
                  size="md"
                  icon={<CheckCircle2 className="h-4 w-4" />}
                  onClick={handleSaveManual}
                >
                  Registrar bloque
                </CozyButton>
              )}
            </div>
          </CozyWindow>
        </div>

        {/* Checklist de sesión + Historial */}
        <div className="lg:col-span-6 space-y-4">
          <CozyWindow
            title="Tareas de esta Sesión"
            headerTone="sage"
            icon={<Check className="h-4 w-4" />}
            headerRight={
              studyTasks.some((t) => t.completed) && (
                <button
                  type="button"
                  onClick={clearCompletedTasks}
                  className="text-[11px] font-bold text-cozy-cocoa underline cursor-pointer mr-1"
                >
                  Limpiar hechas
                </button>
              )
            }
          >
            <form onSubmit={handleAddTask} className="flex gap-2 mb-3">
              <input
                type="text"
                value={taskDraft}
                onChange={(e) => setTaskDraft(e.target.value)}
                placeholder="Ej. Leer apuntes, hacer ejercicios 1-5..."
                className="flex-1 rounded-xl border border-cozy-border/40 bg-white/90 px-3 py-1.5 text-sm font-semibold text-cozy-cocoa outline-none focus:border-cozy-border"
              />
              <CozyButton type="submit" size="sm" variant="primary" icon={<Plus className="h-3.5 w-3.5" />}>
                Añadir
              </CozyButton>
            </form>

            {studyTasks.length === 0 ? (
              <p className="text-center text-xs font-semibold text-cozy-cocoa-light py-3">
                Apunta aquí los pequeños pasos de tu sesión de estudio.
              </p>
            ) : (
              <ul className="space-y-1.5">
                {studyTasks.map((t) => (
                  <li
                    key={t.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-cozy-border/25 bg-white/85 px-2.5 py-2"
                  >
                    <button
                      type="button"
                      onClick={() => toggleStudyTask(t.id)}
                      className="flex items-center gap-2 min-w-0 flex-1 text-left cursor-pointer"
                    >
                      <span
                        className={`inline-flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                          t.completed
                            ? 'border-cozy-border bg-cozy-sage text-cozy-cocoa'
                            : 'border-cozy-border/50 bg-cozy-cream'
                        }`}
                      >
                        {t.completed && <Check className="h-3 w-3 stroke-[3]" />}
                      </span>
                      <span
                        className={`truncate text-xs font-bold ${
                          t.completed ? 'line-through text-cozy-cocoa-light/70' : 'text-cozy-cocoa'
                        }`}
                      >
                        {t.title}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteStudyTask(t.id)}
                      aria-label="Eliminar tarea"
                      className="text-cozy-cocoa-light hover:text-[#8b3232] cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </CozyWindow>

          <CozyWindow
            title={`Historial de Enfoque (${sessions.length})`}
            headerTone="lavender"
            icon={<Clock className="h-4 w-4" />}
          >
            {sessions.length === 0 ? (
              <p className="text-center text-xs font-semibold text-cozy-cocoa-light py-4">
                Tus bloques completados aparecerán aquí para celebrar tu constancia ♡
              </p>
            ) : (
              <ul className="space-y-2 max-h-[34dvh] overflow-y-auto pr-1">
                {sessions.map((s) => (
                  <li
                    key={s.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-cozy-border/25 bg-white/85 px-3 py-2"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-extrabold text-cozy-cocoa">{s.topic}</p>
                      <p className="text-[11px] font-semibold text-cozy-cocoa-light">
                        {format(parseISO(s.session_date), "d 'de' MMM yyyy", { locale: es })}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <CozyBadge tone="butter">{s.duration_minutes} min</CozyBadge>
                      <button
                        type="button"
                        onClick={() => deleteSession(s.id)}
                        aria-label="Eliminar sesión"
                        className="text-cozy-cocoa-light hover:text-[#8b3232] cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CozyWindow>
        </div>
      </div>
    </div>
  )
}
