import { addDays, format, parseISO, startOfWeek } from 'date-fns'
import { es } from 'date-fns/locale'
import {
  BookHeart,
  BookOpen,
  CalendarRange,
  Camera,
  Download,
  Droplets,
  Gift,
  Heart,
  Lightbulb,
  Plus,
  Settings,
  Sparkles,
  Trophy,
  Utensils,
  Wallet,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { CozyBadge, CozyButton, CozyWindow } from '@/components/ui'
import { useChallenges } from '@/modules/challenges/useChallenges'
import { useMealPlanner } from '@/modules/meal-planner/useMealPlanner'
import { useMemories } from '@/modules/memories/useMemories'
import { useTasks } from '@/modules/my-day/useTasks'
import { formatEuro, useFinances } from '@/modules/my-finances/useFinances'
import { getMoodMeta, useJournal } from '@/modules/my-journal/useJournal'
import { useWeeklyFocus } from '@/modules/my-week/useWeeklyFocus'
import { getBookProgress, useBooks } from '@/modules/reading-nook/useBooks'
import { exportAllCozyNotesData } from '@/modules/settings/useUserSettings'
import { useStudySpace } from '@/modules/study-space/useStudySpace'
import { getWellnessMood, useWellness } from '@/modules/wellness/useWellness'
import { useWishlist } from '@/modules/wishlist/useWishlist'
import { useYearReview } from '@/modules/year-in-review/useYearReview'

export function MyWeekWidget() {
  const navigate = useNavigate()
  const weekStart = startOfWeek(new Date(), { weekStartsOn: 1 })
  const weekStartIso = format(weekStart, 'yyyy-MM-dd')
  const { focus } = useWeeklyFocus(weekStartIso)
  const { allTasks } = useTasks()

  const weekIsos = new Set(
    Array.from({ length: 7 }, (_, i) => format(addDays(weekStart, i), 'yyyy-MM-dd')),
  )
  const weekTasks = allTasks.filter((t) => weekIsos.has(t.due_date))
  const completed = weekTasks.filter((t) => t.completed).length

  return (
    <CozyWindow
      title="Mi Semana"
      headerTone="peach"
      icon={<CalendarRange className="h-4 w-4" />}
      showWindowControls={false}
      headerRight={
        <span className="text-xs font-extrabold text-cozy-cocoa/85">
          {completed} / {weekTasks.length}
        </span>
      }
      footer={
        <CozyButton size="sm" variant="secondary" onClick={() => navigate('/module/my-week')}>
          Ver Semana →
        </CozyButton>
      }
    >
      <div className="space-y-2">
        <p className="text-[11px] font-extrabold uppercase tracking-wider text-cozy-cocoa-light">
          Foco semanal
        </p>
        <p className="text-sm font-bold text-cozy-cocoa">
          {focus || 'Aún no has definido tu prioridad de esta semana.'}
        </p>
      </div>
    </CozyWindow>
  )
}

export function MyJournalWidget() {
  const navigate = useNavigate()
  const { entries } = useJournal()
  const latest = entries[0] || null
  const moodMeta = latest ? getMoodMeta(latest.mood) : null

  return (
    <CozyWindow
      title="Mi Diario"
      headerTone="cream"
      icon={<BookHeart className="h-4 w-4" />}
      showWindowControls={false}
      headerRight={
        <span className="text-xs font-extrabold text-cozy-cocoa/80">{entries.length} págs</span>
      }
      footer={
        <CozyButton size="sm" variant="secondary" onClick={() => navigate('/module/my-journal')}>
          Abrir Diario →
        </CozyButton>
      }
    >
      {latest ? (
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <CozyBadge tone={moodMeta.tone} className="text-[10px]">
              {moodMeta.emoji} {moodMeta.label}
            </CozyBadge>
            <span className="text-[11px] font-bold text-cozy-cocoa-light">
              {format(parseISO(latest.entry_date), "d 'de' MMM", { locale: es })}
            </span>
          </div>
          {latest.title && (
            <p className="truncate text-xs font-extrabold text-cozy-cocoa">{latest.title}</p>
          )}
          <p className="text-xs text-cozy-cocoa-light line-clamp-2">{latest.content}</p>
        </div>
      ) : (
        <p className="text-xs font-semibold text-cozy-cocoa-light py-2">
          Escribe tu primera página hoy ♡
        </p>
      )}
    </CozyWindow>
  )
}

export function WellnessWidget() {
  const navigate = useNavigate()
  const todayStr = format(new Date(), 'yyyy-MM-dd')
  const { log, updateLog } = useWellness(todayStr)
  const mood = getWellnessMood(log.mood)

  return (
    <CozyWindow
      title="Bienestar"
      headerTone="pink"
      icon={<Heart className="h-4 w-4" />}
      showWindowControls={false}
      headerRight={
        <button
          type="button"
          onClick={() => updateLog({ water_glasses: log.water_glasses + 1 })}
          title="Sumar 1 vaso de agua"
          className="inline-flex items-center gap-0.5 rounded-full border border-cozy-border/50 bg-cozy-cream px-2 py-0.5 text-[10px] font-extrabold text-cozy-cocoa hover:bg-white cursor-pointer"
        >
          <Plus className="h-2.5 w-2.5" />
          <span>Vaso</span>
        </button>
      }
      footer={
        <CozyButton size="sm" variant="secondary" onClick={() => navigate('/module/wellness')}>
          Ver Bienestar →
        </CozyButton>
      }
    >
      <div className="grid grid-cols-3 gap-2 text-center">
        <div className="rounded-xl bg-cozy-sage-soft p-2">
          <Droplets className="h-4 w-4 mx-auto text-cozy-cocoa mb-0.5" />
          <p className="text-xs font-extrabold text-cozy-cocoa">{log.water_glasses}/8</p>
          <p className="text-[10px] font-bold text-cozy-cocoa-light">Agua</p>
        </div>
        <div className="rounded-xl bg-cozy-lavender/60 p-2">
          <p className="text-sm font-extrabold text-cozy-cocoa">{log.sleep_hours}h</p>
          <p className="text-[10px] font-bold text-cozy-cocoa-light mt-1">Sueño</p>
        </div>
        <div className="rounded-xl bg-cozy-pink-soft p-2">
          <p className="text-base leading-none">{mood.emoji}</p>
          <p className="text-[10px] font-bold text-cozy-cocoa-light mt-1 truncate">{mood.label}</p>
        </div>
      </div>
    </CozyWindow>
  )
}

export function MyFinancesWidget() {
  const navigate = useNavigate()
  const monthKey = format(new Date(), 'yyyy-MM')
  const { totalIncome, totalExpense, balance } = useFinances(monthKey)

  return (
    <CozyWindow
      title="Mis Finanzas"
      headerTone="sage"
      icon={<Wallet className="h-4 w-4" />}
      showWindowControls={false}
      footer={
        <CozyButton size="sm" variant="secondary" onClick={() => navigate('/module/my-finances')}>
          Ver Finanzas →
        </CozyButton>
      }
    >
      <div className="space-y-1.5">
        <p className="text-[11px] font-bold text-cozy-cocoa-light">Balance de este mes</p>
        <p
          className={`font-pixel text-xl ${
            balance >= 0 ? 'text-cozy-forest' : 'text-[#8b3232]'
          }`}
        >
          {formatEuro(balance)}
        </p>
        <div className="flex items-center justify-between text-[11px] font-bold pt-1">
          <span className="text-[#3f7a4d]">+ {formatEuro(totalIncome)}</span>
          <span className="text-[#9e4747]">− {formatEuro(totalExpense)}</span>
        </div>
      </div>
    </CozyWindow>
  )
}

export function StudySpaceWidget() {
  const navigate = useNavigate()
  const { todayMinutes, totalMinutes, sessions } = useStudySpace()

  return (
    <CozyWindow
      title="Espacio de Estudio"
      headerTone="butter"
      icon={<Lightbulb className="h-4 w-4" />}
      showWindowControls={false}
      footer={
        <CozyButton size="sm" variant="secondary" onClick={() => navigate('/module/study-space')}>
          Abrir Pomodoro →
        </CozyButton>
      }
    >
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="text-[11px] font-bold text-cozy-cocoa-light">Enfoque hoy</p>
          <p className="font-pixel text-xl text-cozy-cocoa">{todayMinutes} min</p>
        </div>
        <div className="text-right">
          <CozyBadge tone="sage" className="text-[10px]">
            {sessions.length} sesiones
          </CozyBadge>
          <p className="mt-1 text-[11px] font-bold text-cozy-cocoa-light">
            Total: {totalMinutes} min
          </p>
        </div>
      </div>
    </CozyWindow>
  )
}

export function ReadingNookWidget() {
  const navigate = useNavigate()
  const { books, counts, updateBook } = useBooks()
  const activeBook = books.find((b) => b.status === 'reading') || books[0] || null

  return (
    <CozyWindow
      title="Rincón de Lectura"
      headerTone="peach"
      icon={<BookOpen className="h-4 w-4" />}
      showWindowControls={false}
      headerRight={
        <span className="text-xs font-extrabold text-cozy-cocoa/80">{counts.finished} leídos</span>
      }
      footer={
        <CozyButton size="sm" variant="secondary" onClick={() => navigate('/module/reading-nook')}>
          Ver Estantería →
        </CozyButton>
      }
    >
      {activeBook ? (
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate text-xs font-extrabold text-cozy-cocoa">{activeBook.title}</p>
              {activeBook.author && (
                <p className="truncate text-[11px] font-semibold text-cozy-cocoa-light">
                  {activeBook.author}
                </p>
              )}
            </div>
            {activeBook.total_pages > 0 && activeBook.status !== 'finished' && (
              <button
                type="button"
                onClick={() =>
                  updateBook(activeBook.id, {
                    status: 'reading',
                    current_page: Math.min(
                      activeBook.total_pages,
                      Number(activeBook.current_page || 0) + 10,
                    ),
                  })
                }
                className="shrink-0 rounded-full border border-cozy-border/40 bg-cozy-sage-soft px-2 py-0.5 text-[10px] font-extrabold text-cozy-cocoa hover:bg-cozy-sage cursor-pointer"
              >
                +10p
              </button>
            )}
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full border border-cozy-border/25 bg-cozy-paper">
            <div
              className="h-full rounded-full bg-cozy-sage-dark"
              style={{ width: `${getBookProgress(activeBook)}%` }}
            />
          </div>
        </div>
      ) : (
        <p className="text-xs font-semibold text-cozy-cocoa-light py-2">
          Añade tu próxima lectura en la estantería ♡
        </p>
      )}
    </CozyWindow>
  )
}

export function MealPlannerWidget() {
  const navigate = useNavigate()
  const todayIso = format(new Date(), 'yyyy-MM-dd')
  const { getMeal, pendingShoppingCount } = useMealPlanner()

  const lunch = getMeal(todayIso, 'lunch')
  const dinner = getMeal(todayIso, 'dinner')

  return (
    <CozyWindow
      title="Menú de Hoy"
      headerTone="sage"
      icon={<Utensils className="h-4 w-4" />}
      showWindowControls={false}
      headerRight={
        <CozyBadge tone="butter" className="text-[10px]">
          🛒 {pendingShoppingCount}
        </CozyBadge>
      }
      footer={
        <CozyButton size="sm" variant="secondary" onClick={() => navigate('/module/meal-planner')}>
          Ver Menú →
        </CozyButton>
      }
    >
      <div className="space-y-1.5 text-xs">
        <p className="truncate font-bold text-cozy-cocoa">
          <span className="text-cozy-cocoa-light">🥗 Comida:</span> {lunch || 'Sin planear'}
        </p>
        <p className="truncate font-bold text-cozy-cocoa">
          <span className="text-cozy-cocoa-light">🍲 Cena:</span> {dinner || 'Sin planear'}
        </p>
      </div>
    </CozyWindow>
  )
}

export function MemoriesWidget() {
  const navigate = useNavigate()
  const { memories } = useMemories()
  const latest = memories[0] || null

  return (
    <CozyWindow
      title="Recuerdos"
      headerTone="pink"
      icon={<Camera className="h-4 w-4" />}
      showWindowControls={false}
      headerRight={
        <span className="text-xs font-extrabold text-cozy-cocoa/80">{memories.length}</span>
      }
      footer={
        <CozyButton size="sm" variant="secondary" onClick={() => navigate('/module/memories')}>
          Abrir Álbum →
        </CozyButton>
      }
    >
      {latest ? (
        <div className="flex items-center gap-3">
          <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-cozy-border/30 bg-cozy-paper flex items-center justify-center">
            {latest.photo_url ? (
              <img src={latest.photo_url} alt={latest.title} className="h-full w-full object-cover" />
            ) : (
              <Camera className="h-5 w-5 text-cozy-cocoa-light/60" />
            )}
          </div>
          <div className="min-w-0">
            <p className="font-hand text-xl text-cozy-cocoa truncate leading-tight">
              {latest.title}
            </p>
            <p className="text-[11px] font-bold text-cozy-cocoa-light">
              {format(parseISO(latest.memory_date), "d 'de' MMM yyyy", { locale: es })}
            </p>
          </div>
        </div>
      ) : (
        <p className="text-xs font-semibold text-cozy-cocoa-light py-2">
          Guarda tu primera foto en el álbum ♡
        </p>
      )}
    </CozyWindow>
  )
}

export function ChallengesWidget() {
  const navigate = useNavigate()
  const { challenges } = useChallenges()
  const active =
    challenges.find((c) => (c.completed_days?.length || 0) < c.duration_days) || challenges[0] || null

  const done = active?.completed_days?.length || 0
  const pct = active ? Math.min(100, Math.round((done / active.duration_days) * 100)) : 0

  return (
    <CozyWindow
      title="Retos"
      headerTone="lavender"
      icon={<Trophy className="h-4 w-4" />}
      showWindowControls={false}
      footer={
        <CozyButton size="sm" variant="secondary" onClick={() => navigate('/module/challenges')}>
          Ver Retos →
        </CozyButton>
      }
    >
      {active ? (
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <p className="truncate text-xs font-extrabold text-cozy-cocoa">{active.title}</p>
            <span className="shrink-0 text-[10px] font-extrabold text-cozy-cocoa-light">
              {done}/{active.duration_days}d
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full border border-cozy-border/25 bg-cozy-paper">
            <div
              className="h-full rounded-full bg-cozy-sage-dark"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      ) : (
        <p className="text-xs font-semibold text-cozy-cocoa-light py-2">
          Crea un reto de 7, 21 o 30 días ✨
        </p>
      )}
    </CozyWindow>
  )
}

export function WishlistWidget() {
  const navigate = useNavigate()
  const { items, pendingTotalEuro } = useWishlist()
  const pending = items.filter((i) => !i.purchased)

  return (
    <CozyWindow
      title="Lista de Deseos"
      headerTone="pink"
      icon={<Gift className="h-4 w-4" />}
      showWindowControls={false}
      headerRight={
        <span className="text-xs font-extrabold text-cozy-cocoa/80">{pending.length}</span>
      }
      footer={
        <CozyButton size="sm" variant="secondary" onClick={() => navigate('/module/wishlist')}>
          Ver Deseos →
        </CozyButton>
      }
    >
      {pending.length > 0 ? (
        <div className="space-y-1">
          {pending.slice(0, 2).map((item) => (
            <p key={item.id} className="truncate text-xs font-bold text-cozy-cocoa">
              • {item.name}
            </p>
          ))}
          {pendingTotalEuro > 0 && (
            <p className="text-[11px] font-extrabold text-cozy-cocoa-light pt-1">
              Estimado: {formatEuro(pendingTotalEuro)}
            </p>
          )}
        </div>
      ) : (
        <p className="text-xs font-semibold text-cozy-cocoa-light py-2">
          Sin deseos pendientes todavía ♡
        </p>
      )}
    </CozyWindow>
  )
}

export function YearInReviewWidget() {
  const navigate = useNavigate()
  const year = new Date().getFullYear()
  const { stats, reflection } = useYearReview(year)

  return (
    <CozyWindow
      title={`Resumen ${year}`}
      headerTone="lavender"
      icon={<Sparkles className="h-4 w-4" />}
      showWindowControls={false}
      footer={
        <CozyButton
          size="sm"
          variant="secondary"
          onClick={() => navigate('/module/year-in-review')}
        >
          Ver Mi Año →
        </CozyButton>
      }
    >
      <div className="space-y-1">
        {reflection.word_of_year && (
          <p className="font-hand text-xl text-cozy-cocoa leading-none">
            “{reflection.word_of_year}”
          </p>
        )}
        <p className="text-xs font-bold text-cozy-cocoa-light">
          ✓ {stats.tasksCompleted} tareas · 📚 {stats.booksFinished} libros · 📸{' '}
          {stats.memoriesCount} recuerdos
        </p>
      </div>
    </CozyWindow>
  )
}

export function SettingsQuickWidget() {
  const navigate = useNavigate()

  return (
    <CozyWindow
      title="Ajustes Rápidos"
      headerTone="cream"
      icon={<Settings className="h-4 w-4" />}
      showWindowControls={false}
      footer={
        <CozyButton size="sm" variant="secondary" onClick={() => navigate('/settings')}>
          Abrir Ajustes →
        </CozyButton>
      }
    >
      <div className="flex flex-wrap items-center gap-2">
        <CozyButton
          size="sm"
          variant="primary"
          icon={<Download className="h-3.5 w-3.5" />}
          onClick={exportAllCozyNotesData}
        >
          Backup JSON
        </CozyButton>
      </div>
    </CozyWindow>
  )
}
