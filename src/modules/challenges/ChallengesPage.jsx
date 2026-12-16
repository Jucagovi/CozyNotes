import { useState } from 'react'
import { ArrowLeft, Check, Gift, Plus, Sparkles, Trash2, Trophy } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import guineaPigsEmpty from '@/assets/guinea-pigs-empty.jpg'
import { CozyBadge, CozyButton, CozyWindow } from '@/components/ui'
import {
  CHALLENGE_DURATIONS,
  CHALLENGE_TONES,
  getChallengeTone,
  useChallenges,
} from './useChallenges'

export function ChallengesPage() {
  const navigate = useNavigate()
  const { challenges, addChallenge, toggleDay, deleteChallenge } = useChallenges()

  const [title, setTitle] = useState('')
  const [reward, setReward] = useState('')
  const [durationDays, setDurationDays] = useState(21)
  const [tone, setTone] = useState('lavender')
  const [filter, setFilter] = useState('all')

  const handleAdd = (e) => {
    e.preventDefault()
    if (!title.trim()) return
    addChallenge({ title, reward, duration_days: durationDays, tone })
    setTitle('')
    setReward('')
  }

  const filtered = challenges.filter((c) => {
    const done = (c.completed_days?.length || 0) >= c.duration_days
    if (filter === 'active') return !done
    if (filter === 'completed') return done
    return true
  })

  const completedTotal = challenges.filter(
    (c) => (c.completed_days?.length || 0) >= c.duration_days,
  ).length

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
          <CozyBadge tone="lavender">{challenges.length} retos</CozyBadge>
          <CozyBadge tone="butter">
            <Trophy className="h-3 w-3" /> {completedTotal} logrados
          </CozyBadge>
        </div>
      </div>

      <CozyWindow
        title="Retos Personales"
        headerTone="lavender"
        icon={<Trophy className="h-4 w-4" />}
        headerRight={
          <div className="flex items-center gap-1 mr-1">
            {[
              { id: 'all', label: 'Todos' },
              { id: 'active', label: 'Activos' },
              { id: 'completed', label: 'Logrados' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setFilter(item.id)}
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold cursor-pointer ${
                  filter === item.id
                    ? 'bg-cozy-cream border border-cozy-border text-cozy-cocoa'
                    : 'text-cozy-cocoa/75 hover:bg-cozy-cream/50'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        }
      >
        {/* Formulario crear reto */}
        <form
          onSubmit={handleAdd}
          className="mb-5 rounded-2xl border-2 border-cozy-border/35 bg-white/85 p-3 space-y-3"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ej. 30 días sin redes antes de dormir, 21 días leyendo..."
              className="rounded-xl border border-cozy-border/40 bg-cozy-cream/60 px-3 py-2 text-sm font-bold text-cozy-cocoa outline-none focus:border-cozy-border"
            />
            <input
              type="text"
              value={reward}
              onChange={(e) => setReward(e.target.value)}
              placeholder="Recompensa al completarlo (opcional)"
              className="rounded-xl border border-cozy-border/40 bg-cozy-cream/60 px-3 py-2 text-sm font-semibold text-cozy-cocoa outline-none focus:border-cozy-border"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <span className="font-bold text-cozy-cocoa-light">Duración:</span>
              {CHALLENGE_DURATIONS.map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDurationDays(d)}
                  className={`rounded-full border px-2.5 py-0.5 font-extrabold cursor-pointer ${
                    durationDays === d
                      ? 'border-cozy-border bg-cozy-sage text-cozy-cocoa'
                      : 'border-cozy-border/30 bg-cozy-cream text-cozy-cocoa-light'
                  }`}
                >
                  {d} días
                </button>
              ))}
              <input
                type="number"
                min={1}
                max={365}
                value={durationDays}
                onChange={(e) => setDurationDays(Math.max(1, Number(e.target.value) || 1))}
                aria-label="Duración personalizada en días"
                className="w-16 rounded-full border border-cozy-border/40 bg-white px-2.5 py-0.5 text-center font-extrabold text-cozy-cocoa outline-none"
              />
            </div>

            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1.5">
                {CHALLENGE_TONES.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTone(t.id)}
                    aria-label={t.id}
                    className={`h-6 w-6 rounded-full border-2 cursor-pointer transition-transform ${t.bg} ${
                      tone === t.id ? 'scale-110 border-cozy-border' : 'border-cozy-border/30'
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
                Crear reto
              </CozyButton>
            </div>
          </div>
        </form>

        {/* Lista de retos */}
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center text-center py-8">
            <img
              src={guineaPigsEmpty}
              alt="Dos cobayas descansando"
              className="h-32 w-32 rounded-2xl object-cover mix-blend-multiply mb-2"
            />
            <p className="text-sm font-extrabold text-cozy-cocoa">
              No hay retos en esta vista todavía
            </p>
            <p className="text-xs font-semibold text-cozy-cocoa-light mt-1">
              Crea un reto de 7, 14, 21 o 30 días y ve rellenando cada casilla ♡
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map((challenge) => {
              const completedDays = challenge.completed_days || []
              const doneCount = completedDays.length
              const pct = Math.min(100, Math.round((doneCount / challenge.duration_days) * 100))
              const isCompleted = doneCount >= challenge.duration_days
              const toneMeta = getChallengeTone(challenge.tone)

              return (
                <article
                  key={challenge.id}
                  className={`rounded-2xl border-2 p-4 space-y-3 transition-all ${
                    isCompleted
                      ? 'border-cozy-border bg-cozy-butter/40 shadow-cozy-sm'
                      : 'border-cozy-border/35 bg-white/90'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-extrabold text-cozy-cocoa">
                          {challenge.title}
                        </h3>
                        <CozyBadge tone={isCompleted ? 'butter' : challenge.tone} className="text-[10px]">
                          {doneCount} / {challenge.duration_days} días ({pct}%)
                        </CozyBadge>
                      </div>
                      {challenge.reward && (
                        <p className="mt-1 flex items-center gap-1 text-xs font-bold text-cozy-cocoa-light">
                          <Gift className="h-3.5 w-3.5" /> Recompensa: {challenge.reward}
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => deleteChallenge(challenge.id)}
                      aria-label="Eliminar reto"
                      className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-cozy-border/30 bg-cozy-cream text-[#8b3232] hover:bg-white cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {/* Banner de celebración al completar */}
                  {isCompleted && (
                    <div className="flex items-center justify-center gap-2 rounded-xl border-2 border-cozy-border bg-cozy-butter px-3 py-2 text-xs font-extrabold text-cozy-cocoa">
                      <Sparkles className="h-4 w-4" />
                      <span>¡Reto completado! ¡Enhorabuena, lo conseguiste! 🏆♡</span>
                      <Sparkles className="h-4 w-4" />
                    </div>
                  )}

                  {/* Barra de progreso */}
                  <div className="h-2.5 w-full overflow-hidden rounded-full border border-cozy-border/25 bg-cozy-paper">
                    <div
                      className="h-full rounded-full bg-cozy-sage-dark transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>

                  {/* Cuadrícula de días */}
                  <div className="grid grid-cols-7 sm:grid-cols-10 gap-1.5">
                    {Array.from({ length: challenge.duration_days }, (_, idx) => {
                      const dayNum = idx + 1
                      const checked = completedDays.includes(dayNum)
                      return (
                        <button
                          key={dayNum}
                          type="button"
                          onClick={() => toggleDay(challenge.id, dayNum)}
                          className={`flex h-9 flex-col items-center justify-center rounded-xl border-2 text-xs font-extrabold transition-all cursor-pointer ${
                            checked
                              ? `border-cozy-border ${toneMeta.bg} text-cozy-cocoa shadow-cozy-sm`
                              : 'border-cozy-border/25 bg-cozy-cream/70 text-cozy-cocoa-light hover:bg-cozy-paper'
                          }`}
                        >
                          {checked ? <Check className="h-4 w-4 stroke-[3]" /> : dayNum}
                        </button>
                      )
                    })}
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </CozyWindow>
    </div>
  )
}
