import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import { LogOut } from 'lucide-react'
import { Link } from 'react-router-dom'
import { CozyBadge, CozyButton, CozyCard } from '@/components/ui'
import { DailyQuoteWidget } from '@/components/widgets/DailyQuoteWidget'
import { MiniCalendarWidget } from '@/components/widgets/MiniCalendarWidget'
import {
  ChallengesWidget,
  MealPlannerWidget,
  MemoriesWidget,
  MyFinancesWidget,
  MyJournalWidget,
  MyWeekWidget,
  ReadingNookWidget,
  SettingsQuickWidget,
  StudySpaceWidget,
  WellnessWidget,
  WishlistWidget,
  YearInReviewWidget,
} from '@/components/widgets/ModuleHomeWidgets'
import { RetroClockWidget } from '@/components/widgets/RetroClockWidget'
import { useAuth } from '@/context/AuthContext'
import { PLANNER_MODULES } from '@/lib/modulesRegistry'
import { CountdownWidget } from '@/modules/countdown/CountdownWidget'
import { GoalsWidget } from '@/modules/goals/GoalsWidget'
import { DailyHabitsWidget } from '@/modules/habit-tracker/DailyHabitsWidget'
import { TodayTasksWidget } from '@/modules/my-day/TodayTasksWidget'
import { QuickNotesWidget } from '@/modules/quick-notes/QuickNotesWidget'
import { useUserSettings } from '@/modules/settings/useUserSettings'

const TILE_BG = {
  pink: 'bg-cozy-pink-soft',
  sage: 'bg-cozy-sage-soft',
  butter: 'bg-cozy-butter/70',
  lavender: 'bg-cozy-lavender/70',
  peach: 'bg-cozy-peach/70',
  cream: 'bg-cozy-paper',
}

const PINNED_WIDGET_MAP = [
  { id: 'myWeek', Component: MyWeekWidget },
  { id: 'myJournal', Component: MyJournalWidget },
  { id: 'wellness', Component: WellnessWidget },
  { id: 'myFinances', Component: MyFinancesWidget },
  { id: 'studySpace', Component: StudySpaceWidget },
  { id: 'readingNook', Component: ReadingNookWidget },
  { id: 'mealPlanner', Component: MealPlannerWidget },
  { id: 'memories', Component: MemoriesWidget },
  { id: 'challenges', Component: ChallengesWidget },
  { id: 'wishlist', Component: WishlistWidget },
  { id: 'yearInReview', Component: YearInReviewWidget },
  { id: 'settingsWidget', Component: SettingsQuickWidget },
]

export function HomePage() {
  const { displayName, isDemoMode, signOut } = useAuth()
  const { settings } = useUserSettings()

  const greetingName = settings.display_name?.trim() || displayName
  const subtitle = settings.planner_subtitle?.trim() || 'Un pequeño avance cada día ♡'
  const vis = settings.visible_widgets

  const todayFormatted = format(new Date(), "EEE, d 'de' MMM yyyy", { locale: es })
  const todayLabel = todayFormatted.charAt(0).toUpperCase() + todayFormatted.slice(1)

  const showLeftCol = vis.calendar || vis.countdown
  const pinnedModuleWidgets = PINNED_WIDGET_MAP.filter(({ id }) => Boolean(vis[id]))

  return (
    <div className="space-y-4 sm:space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <CozyCard className="flex items-center gap-3 py-2 px-3.5">
          <img
            src="./pwa-icon-512.png"
            alt="CozyNotes"
            className="h-10 w-10 rounded-xl border-2 border-cozy-border object-cover"
          />
          <div>
            <h1 className="font-pixel text-lg sm:text-xl text-cozy-cocoa leading-none">
              CozyNotes.
            </h1>
            <p className="mt-0.5 text-[11px] font-semibold text-cozy-cocoa-light">{subtitle}</p>
          </div>
        </CozyCard>

        <div className="flex flex-wrap items-center gap-2">
          <CozyCard className="py-1.5 px-3 text-xs font-extrabold text-cozy-cocoa">
            {todayLabel}
          </CozyCard>
          {isDemoMode && <CozyBadge tone="butter">Vista previa local</CozyBadge>}
          <CozyButton
            size="sm"
            variant="secondary"
            icon={<LogOut className="h-3.5 w-3.5" />}
            onClick={() => void signOut()}
            title="Cerrar sesión"
          >
            <span className="hidden sm:inline">Salir</span>
          </CozyButton>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-start">
        {showLeftCol && (
          <div className="lg:col-span-4 space-y-4">
            {vis.calendar && <MiniCalendarWidget />}
            {vis.countdown && <CountdownWidget />}
          </div>
        )}

        <div className={`${showLeftCol ? 'lg:col-span-8' : 'lg:col-span-12'} space-y-4`}>
          {(vis.clock || vis.quote) && (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
              {vis.clock && (
                <div
                  className={`${vis.quote ? 'md:col-span-7' : 'md:col-span-12'} flex justify-center md:justify-start`}
                >
                  <RetroClockWidget name={greetingName} />
                </div>
              )}
              {vis.quote && (
                <div className={`${vis.clock ? 'md:col-span-5' : 'md:col-span-12'} h-full`}>
                  <DailyQuoteWidget />
                </div>
              )}
            </div>
          )}

          {(vis.tasks || vis.habits || vis.goals) && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {vis.tasks && <TodayTasksWidget />}
              {vis.habits && <DailyHabitsWidget />}
              {vis.goals && <GoalsWidget />}
            </div>
          )}

          {(vis.appLauncher || vis.quickNotes) && (
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
              {vis.appLauncher && (
                <CozyCard className={`${vis.quickNotes ? 'xl:col-span-8' : 'xl:col-span-12'} p-3`}>
                  <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
                    {PLANNER_MODULES.map((mod) => {
                      const Icon = mod.icon
                      return (
                        <Link
                          key={mod.id}
                          to={mod.path}
                          title={mod.label}
                          className="group flex flex-col items-center rounded-xl border border-cozy-border/35 bg-white/85 p-2 text-center transition-all hover:-translate-y-0.5 hover:border-cozy-border hover:shadow-cozy-sm"
                        >
                          <span
                            className={`inline-flex h-9 w-9 items-center justify-center rounded-xl border border-cozy-border/30 text-cozy-cocoa transition-transform group-hover:scale-105 ${TILE_BG[mod.tone] || TILE_BG.cream}`}
                          >
                            <Icon className="h-4 w-4" />
                          </span>
                          <span className="mt-1.5 w-full truncate text-[10px] font-extrabold text-cozy-cocoa">
                            {mod.shortLabel}
                          </span>
                        </Link>
                      )
                    })}
                  </div>
                </CozyCard>
              )}

              {vis.quickNotes && (
                <div className={vis.appLauncher ? 'xl:col-span-4' : 'xl:col-span-12'}>
                  <QuickNotesWidget />
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Ventanas adicionales de módulos fijados desde Ajustes */}
      {pinnedModuleWidgets.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-start">
          {pinnedModuleWidgets.map(({ id, Component }) => (
            <Component key={id} />
          ))}
        </div>
      )}
    </div>
  )
}
