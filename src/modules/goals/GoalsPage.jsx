import { useState } from 'react'
import { format, parseISO } from 'date-fns'
import { es } from 'date-fns/locale'
import {
  ArrowLeft,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Plus,
  Target,
  Trash2,
  X,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import guineaPigsEmpty from '@/assets/guinea-pigs-empty.jpg'
import { CozyBadge, CozyButton, CozyCard, CozyWindow } from '@/components/ui'
import {
  getGoalProgress,
  GOAL_CATEGORIES,
  isGoalCompleted,
  useGoals,
} from './useGoals'

export function GoalsPage() {
  const navigate = useNavigate()
  const [year, setYear] = useState(() => new Date().getFullYear())
  const [statusFilter, setStatusFilter] = useState('all')
  const [categoryFilter, setCategoryFilter] = useState('Todas')

  const [title, setTitle] = useState('')
  const [category, setCategory] = useState('Personal')
  const [targetDate, setTargetDate] = useState('')
  const [milestoneDrafts, setMilestoneDrafts] = useState({})

  const {
    goals,
    completedCount,
    totalCount,
    addGoal,
    toggleGoalDirect,
    deleteGoal,
    addMilestone,
    toggleMilestone,
    deleteMilestone,
  } = useGoals(year)

  const filteredGoals = goals.filter((g) => {
    const done = isGoalCompleted(g)
    if (statusFilter === 'active' && done) return false
    if (statusFilter === 'completed' && !done) return false
    if (categoryFilter !== 'Todas' && g.category !== categoryFilter) return false
    return true
  })

  const overallProgress =
    totalCount > 0
      ? Math.round(goals.reduce((sum, g) => sum + getGoalProgress(g), 0) / totalCount)
      : 0

  const handleAddGoal = (e) => {
    e.preventDefault()
    if (!title.trim()) return
    addGoal({ title, category, goal_year: year, target_date: targetDate })
    setTitle('')
    setTargetDate('')
  }

  const handleAddMilestone = (e, goalId) => {
    e.preventDefault()
    const text = milestoneDrafts[goalId] || ''
    if (!text.trim()) return
    addMilestone(goalId, text)
    setMilestoneDrafts((prev) => ({ ...prev, [goalId]: '' }))
  }

  return (
    <div className="mx-auto max-w-4xl space-y-4">
      {/* Cabecera */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <CozyButton
          size="sm"
          variant="secondary"
          icon={<ArrowLeft className="h-3.5 w-3.5" />}
          onClick={() => navigate('/')}
        >
          Volver al Home
        </CozyButton>

        <div className="flex items-center gap-1.5">
          <CozyButton
            size="sm"
            variant="secondary"
            onClick={() => setYear((y) => y - 1)}
            aria-label="Año anterior"
          >
            <ChevronLeft className="h-4 w-4" />
          </CozyButton>
          <CozyBadge tone="butter" className="px-3 py-1 text-xs font-pixel">
            {year}
          </CozyBadge>
          <CozyButton
            size="sm"
            variant="secondary"
            onClick={() => setYear((y) => y + 1)}
            aria-label="Año siguiente"
          >
            <ChevronRight className="h-4 w-4" />
          </CozyButton>
        </div>
      </div>

      {/* Resumen anual */}
      <CozyCard className="p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-cozy-border/40 bg-cozy-butter text-cozy-cocoa">
              <Target className="h-5 w-5" />
            </span>
            <div>
              <h1 className="font-pixel text-base sm:text-lg text-cozy-cocoa leading-tight">
                Objetivos {year}
              </h1>
              <p className="text-xs font-bold text-cozy-cocoa-light">
                {completedCount} de {totalCount} metas completadas
              </p>
            </div>
          </div>
          <span className="font-pixel text-xl text-cozy-cocoa">{overallProgress}%</span>
        </div>
        <div className="h-3 w-full overflow-hidden rounded-full border border-cozy-border/40 bg-cozy-paper">
          <div
            className="h-full rounded-full bg-cozy-sage-dark transition-all duration-300"
            style={{ width: `${overallProgress}%` }}
          />
        </div>
      </CozyCard>

      {/* Ventana de objetivos */}
      <CozyWindow
        title={`Mis Metas de ${year}`}
        headerTone="butter"
        icon={<Target className="h-4 w-4" />}
        headerRight={
          <div className="flex items-center gap-1 mr-1">
            {[
              { id: 'all', label: 'Todos' },
              { id: 'active', label: 'En curso' },
              { id: 'completed', label: 'Logrados' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setStatusFilter(item.id)}
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold cursor-pointer transition-colors ${
                  statusFilter === item.id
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
        {/* Formulario crear objetivo */}
        <form
          onSubmit={handleAddGoal}
          className="mb-4 rounded-2xl border-2 border-cozy-border/35 bg-white/85 p-3 space-y-2.5"
        >
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ej. Leer 12 libros, Ahorrar para un viaje, Aprender acuarela..."
              className="flex-1 rounded-xl border border-cozy-border/40 bg-cozy-cream/60 px-3 py-2 text-sm font-semibold text-cozy-cocoa outline-none focus:border-cozy-border"
            />
            <CozyButton
              type="submit"
              variant="primary"
              size="md"
              icon={<Plus className="h-4 w-4" />}
            >
              Añadir meta
            </CozyButton>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs">
            <label className="flex items-center gap-1.5 font-bold text-cozy-cocoa-light">
              Categoría:
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="rounded-full border border-cozy-border/40 bg-cozy-cream px-2.5 py-0.5 font-bold text-cozy-cocoa outline-none cursor-pointer"
              >
                {GOAL_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.id}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex items-center gap-1.5 font-bold text-cozy-cocoa-light">
              Fecha objetivo (opcional):
              <input
                type="date"
                value={targetDate}
                onChange={(e) => setTargetDate(e.target.value)}
                className="rounded-full border border-cozy-border/40 bg-cozy-cream px-2.5 py-0.5 font-bold text-cozy-cocoa outline-none cursor-pointer"
              />
            </label>
          </div>
        </form>

        {/* Filtro rápido de categorías */}
        <div className="mb-4 flex flex-wrap items-center gap-1.5">
          {['Todas', ...GOAL_CATEGORIES.map((c) => c.id)].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`rounded-full border px-2.5 py-0.5 text-xs font-bold cursor-pointer transition-colors ${
                categoryFilter === cat
                  ? 'border-cozy-border bg-cozy-sage text-cozy-cocoa'
                  : 'border-cozy-border/25 bg-cozy-cream text-cozy-cocoa-light hover:bg-cozy-paper'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Listado de objetivos */}
        {filteredGoals.length === 0 ? (
          <div className="flex flex-col items-center text-center py-8">
            <img
              src={guineaPigsEmpty}
              alt="Dos cobayas descansando"
              className="h-32 w-32 rounded-2xl object-cover mix-blend-multiply mb-2"
            />
            <p className="text-sm font-extrabold text-cozy-cocoa">
              No hay objetivos en esta vista para {year}
            </p>
            <p className="text-xs font-semibold text-cozy-cocoa-light mt-1">
              Añade una meta arriba y divídela en pequeños hitos alcanzables ♡
            </p>
          </div>
        ) : (
          <div className="space-y-3.5">
            {filteredGoals.map((goal) => {
              const pct = getGoalProgress(goal)
              const done = isGoalCompleted(goal)
              const milestones = goal.milestones || []

              return (
                <article
                  key={goal.id}
                  className={`rounded-2xl border-2 p-3.5 space-y-3 transition-all ${
                    done
                      ? 'border-cozy-sage-dark bg-cozy-sage-soft/55'
                      : 'border-cozy-border/35 bg-white/90'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        {milestones.length === 0 && (
                          <button
                            type="button"
                            onClick={() => toggleGoalDirect(goal)}
                            aria-label="Completar objetivo"
                            className={`inline-flex h-5 w-5 items-center justify-center rounded-md border-2 cursor-pointer ${
                              done
                                ? 'border-cozy-border bg-cozy-sage text-cozy-cocoa'
                                : 'border-cozy-border/50 bg-cozy-cream'
                            }`}
                          >
                            {done && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                          </button>
                        )}
                        <h3
                          className={`text-sm sm:text-base font-extrabold ${
                            done ? 'line-through text-cozy-cocoa-light' : 'text-cozy-cocoa'
                          }`}
                        >
                          {goal.title}
                        </h3>
                      </div>

                      <div className="mt-1 flex flex-wrap items-center gap-1.5">
                        <CozyBadge tone={goal.tone} className="text-[10px]">
                          {goal.category}
                        </CozyBadge>
                        {goal.target_date && (
                          <CozyBadge tone="cream" className="text-[10px]">
                            <Calendar className="h-2.5 w-2.5" />
                            {format(parseISO(goal.target_date), "d 'de' MMM yyyy", { locale: es })}
                          </CozyBadge>
                        )}
                        <CozyBadge tone={done ? 'sage' : 'butter'} className="text-[10px]">
                          {pct}% completado
                        </CozyBadge>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => deleteGoal(goal.id)}
                      title="Eliminar objetivo"
                      aria-label="Eliminar objetivo"
                      className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-cozy-border/30 bg-cozy-cream text-[#8b3232] hover:bg-white cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {/* Barra de progreso */}
                  <div className="h-2.5 w-full overflow-hidden rounded-full border border-cozy-border/30 bg-cozy-paper">
                    <div
                      className="h-full rounded-full bg-cozy-sage-dark transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>

                  {/* Subtareas / Hitos */}
                  <div className="space-y-1.5 pt-1">
                    {milestones.map((m) => (
                      <div
                        key={m.id}
                        className="flex items-center justify-between gap-2 rounded-xl border border-cozy-border/20 bg-cozy-cream/80 px-2.5 py-1.5"
                      >
                        <button
                          type="button"
                          onClick={() => toggleMilestone(goal.id, m.id)}
                          className="flex items-center gap-2 min-w-0 flex-1 text-left cursor-pointer"
                        >
                          <span
                            className={`inline-flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                              m.completed
                                ? 'border-cozy-border bg-cozy-sage text-cozy-cocoa'
                                : 'border-cozy-border/50 bg-white'
                            }`}
                          >
                            {m.completed && <Check className="h-3 w-3 stroke-[3]" />}
                          </span>
                          <span
                            className={`truncate text-xs font-bold ${
                              m.completed
                                ? 'line-through text-cozy-cocoa-light/70'
                                : 'text-cozy-cocoa'
                            }`}
                          >
                            {m.title}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteMilestone(goal.id, m.id)}
                          aria-label="Borrar hito"
                          className="text-cozy-cocoa-light hover:text-[#8b3232] cursor-pointer"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}

                    <form
                      onSubmit={(e) => handleAddMilestone(e, goal.id)}
                      className="flex items-center gap-1.5 pt-1"
                    >
                      <input
                        type="text"
                        value={milestoneDrafts[goal.id] || ''}
                        onChange={(e) =>
                          setMilestoneDrafts((prev) => ({ ...prev, [goal.id]: e.target.value }))
                        }
                        placeholder="+ Añadir hito o paso intermedio..."
                        className="flex-1 rounded-xl border border-cozy-border/30 bg-white/80 px-2.5 py-1 text-xs font-semibold text-cozy-cocoa outline-none focus:border-cozy-border"
                      />
                      <button
                        type="submit"
                        className="rounded-xl border border-cozy-border/50 bg-cozy-butter/80 px-2.5 py-1 text-xs font-extrabold text-cozy-cocoa hover:bg-cozy-butter cursor-pointer"
                      >
                        Añadir
                      </button>
                    </form>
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
