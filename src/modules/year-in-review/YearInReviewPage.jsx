import { useState } from 'react'
import { format, parseISO } from 'date-fns'
import { es } from 'date-fns/locale'
import {
  ArrowLeft,
  BookHeart,
  BookOpen,
  Camera,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flame,
  Heart,
  Sparkles,
  Target,
  Trophy,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { CozyBadge, CozyButton, CozyCard, CozyWindow } from '@/components/ui'
import { useYearReview } from './useYearReview'

export function YearInReviewPage() {
  const navigate = useNavigate()
  const [year, setYear] = useState(() => new Date().getFullYear())
  const { stats, reflection, updateReflection } = useYearReview(year)

  const metricCards = [
    {
      label: 'Tareas completadas',
      value: stats.tasksCompleted,
      icon: CheckSquare,
      bg: 'bg-cozy-sage-soft',
    },
    {
      label: 'Mejor racha hábitos',
      value: `${stats.bestHabitStreak} d`,
      sub: `${stats.habitCheckins} días marcados`,
      icon: Flame,
      bg: 'bg-cozy-butter/70',
    },
    {
      label: 'Objetivos logrados',
      value: `${stats.goalsCompleted} / ${stats.goalsTotal}`,
      icon: Target,
      bg: 'bg-cozy-peach/65',
    },
    {
      label: 'Libros leídos',
      value: stats.booksFinished,
      icon: BookOpen,
      bg: 'bg-cozy-lavender/65',
    },
    {
      label: 'Páginas en el diario',
      value: stats.journalCount,
      icon: BookHeart,
      bg: 'bg-cozy-pink-soft',
    },
    {
      label: 'Tiempo enfocado',
      value: `${stats.studyMinutes} m`,
      sub: `${stats.challengesCompleted} retos logrados`,
      icon: Clock,
      bg: 'bg-cozy-cream',
    },
  ]

  return (
    <div className="mx-auto max-w-5xl space-y-4">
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
          <CozyBadge tone="lavender" className="px-3 py-1 text-xs font-pixel">
            Resumen {year}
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

      {/* Portada emotiva + palabra del año */}
      <CozyCard className="p-5 bg-cozy-cream/95 text-center">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-cozy-border/40 bg-cozy-lavender/60 px-3 py-1 text-xs font-extrabold text-cozy-cocoa mb-2">
          <Sparkles className="h-3.5 w-3.5" />
          <span>Mi Año en Resumen</span>
        </div>
        <h1 className="font-pixel text-2xl sm:text-3xl text-cozy-cocoa">{year}</h1>
        <p className="mt-1 text-xs font-semibold text-cozy-cocoa-light">
          Celebra todo lo que has crecido, aprendido y disfrutado este año ♡
        </p>

        <div className="mt-4 mx-auto max-w-xs">
          <label className="block text-[11px] font-extrabold uppercase tracking-wider text-cozy-cocoa-light mb-1">
            Mi palabra de {year}
          </label>
          <input
            type="text"
            value={reflection.word_of_year}
            onChange={(e) => updateReflection({ word_of_year: e.target.value })}
            placeholder="Ej. Calma, Crecimiento, Hogar..."
            className="w-full rounded-full border-2 border-cozy-border/50 bg-white px-4 py-1.5 text-center font-hand text-2xl text-cozy-cocoa outline-none focus:border-cozy-border"
          />
        </div>
      </CozyCard>

      {/* Rejilla de métricas agregadas */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {metricCards.map(({ label, value, sub, icon: Icon, bg }) => (
          <CozyCard key={label} className={`p-3 text-center ${bg}`}>
            <Icon className="h-5 w-5 mx-auto text-cozy-cocoa mb-1" />
            <p className="font-pixel text-lg sm:text-xl text-cozy-cocoa leading-tight">{value}</p>
            <p className="mt-1 text-[11px] font-extrabold text-cozy-cocoa leading-tight">{label}</p>
            {sub && <p className="mt-0.5 text-[10px] font-semibold text-cozy-cocoa-light">{sub}</p>}
          </CozyCard>
        ))}
      </div>

      {/* Reflexiones personales del año */}
      <CozyWindow
        title={`Reflexiones de ${year}`}
        headerTone="lavender"
        icon={<Heart className="h-4 w-4" />}
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <label className="block space-y-1.5">
            <span className="inline-flex items-center gap-1 text-xs font-extrabold text-cozy-cocoa">
              <Trophy className="h-3.5 w-3.5" /> Lo mejor del año
            </span>
            <textarea
              rows={5}
              value={reflection.highlights}
              onChange={(e) => updateReflection({ highlights: e.target.value })}
              placeholder="Momentos inolvidables, logros pequeños y grandes..."
              className="w-full resize-none rounded-2xl border border-cozy-border/35 bg-white/90 p-3 text-sm text-cozy-cocoa outline-none focus:border-cozy-border"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="inline-flex items-center gap-1 text-xs font-extrabold text-cozy-cocoa">
              <Sparkles className="h-3.5 w-3.5" /> Aprendizajes
            </span>
            <textarea
              rows={5}
              value={reflection.lessons}
              onChange={(e) => updateReflection({ lessons: e.target.value })}
              placeholder="¿Qué te ha enseñado este año sobre ti misma?"
              className="w-full resize-none rounded-2xl border border-cozy-border/35 bg-white/90 p-3 text-sm text-cozy-cocoa outline-none focus:border-cozy-border"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="inline-flex items-center gap-1 text-xs font-extrabold text-cozy-cocoa">
              <Heart className="h-3.5 w-3.5" /> Gratitud
            </span>
            <textarea
              rows={5}
              value={reflection.gratitude}
              onChange={(e) => updateReflection({ gratitude: e.target.value })}
              placeholder="Personas, momentos y cositas por las que das gracias ♡"
              className="w-full resize-none rounded-2xl border border-cozy-border/35 bg-white/90 p-3 text-sm text-cozy-cocoa outline-none focus:border-cozy-border"
            />
          </label>
        </div>
      </CozyWindow>

      {/* Recuerdos destacados del año */}
      <CozyWindow
        title={`Recuerdos Destacados de ${year} (${stats.memoriesCount})`}
        headerTone="pink"
        icon={<Camera className="h-4 w-4" />}
        footer={
          <CozyButton size="sm" variant="secondary" onClick={() => navigate('/module/memories')}>
            Abrir Álbum Completo →
          </CozyButton>
        }
      >
        {stats.featuredMemories.length === 0 ? (
          <p className="text-center text-xs font-semibold text-cozy-cocoa-light py-4">
            Aún no hay recuerdos guardados en {year}. Añade fotos en el módulo de Recuerdos para
            verlos aquí ✨
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {stats.featuredMemories.map((m) => (
              <div
                key={m.id}
                onClick={() => navigate('/module/memories')}
                className="cursor-pointer rounded-2xl border-2 border-cozy-border/35 bg-white p-2.5 shadow-cozy-sm hover:-translate-y-0.5 transition-transform"
              >
                <div className="aspect-4/3 w-full overflow-hidden rounded-xl bg-cozy-paper flex items-center justify-center">
                  {m.photo_url ? (
                    <img src={m.photo_url} alt={m.title} className="h-full w-full object-cover" />
                  ) : (
                    <Camera className="h-6 w-6 text-cozy-cocoa-light/50" />
                  )}
                </div>
                <p className="mt-2 font-hand text-xl text-cozy-cocoa truncate">{m.title}</p>
                <p className="text-[10px] font-bold text-cozy-cocoa-light">
                  {format(parseISO(m.memory_date), "d 'de' MMM yyyy", { locale: es })}
                </p>
              </div>
            ))}
          </div>
        )}
      </CozyWindow>
    </div>
  )
}
