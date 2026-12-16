import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes, useParams } from 'react-router-dom'
import { CozyLayout } from '@/components/layout/CozyLayout'
import { ModulePlaceholder } from '@/components/ModulePlaceholder'
import { AuthProvider, useAuth } from '@/context/AuthContext'
import { getModuleById } from '@/lib/modulesRegistry'
import { LoginPage } from '@/modules/auth/LoginPage'
import { HomePage } from '@/modules/home/HomePage'

const ChallengesPage = lazy(() =>
  import('@/modules/challenges/ChallengesPage').then((m) => ({ default: m.ChallengesPage })),
)
const ExplorePage = lazy(() =>
  import('@/modules/explore/ExplorePage').then((m) => ({ default: m.ExplorePage })),
)
const GoalsPage = lazy(() =>
  import('@/modules/goals/GoalsPage').then((m) => ({ default: m.GoalsPage })),
)
const HabitTrackerPage = lazy(() =>
  import('@/modules/habit-tracker/HabitTrackerPage').then((m) => ({ default: m.HabitTrackerPage })),
)
const MealPlannerPage = lazy(() =>
  import('@/modules/meal-planner/MealPlannerPage').then((m) => ({ default: m.MealPlannerPage })),
)
const MemoriesPage = lazy(() =>
  import('@/modules/memories/MemoriesPage').then((m) => ({ default: m.MemoriesPage })),
)
const MyCalendarPage = lazy(() =>
  import('@/modules/my-calendar/MyCalendarPage').then((m) => ({ default: m.MyCalendarPage })),
)
const MyDayPage = lazy(() =>
  import('@/modules/my-day/MyDayPage').then((m) => ({ default: m.MyDayPage })),
)
const MyFinancesPage = lazy(() =>
  import('@/modules/my-finances/MyFinancesPage').then((m) => ({ default: m.MyFinancesPage })),
)
const MyJournalPage = lazy(() =>
  import('@/modules/my-journal/MyJournalPage').then((m) => ({ default: m.MyJournalPage })),
)
const MyWeekPage = lazy(() =>
  import('@/modules/my-week/MyWeekPage').then((m) => ({ default: m.MyWeekPage })),
)
const ReadingNookPage = lazy(() =>
  import('@/modules/reading-nook/ReadingNookPage').then((m) => ({ default: m.ReadingNookPage })),
)
const SettingsPage = lazy(() =>
  import('@/modules/settings/SettingsPage').then((m) => ({ default: m.SettingsPage })),
)
const StudySpacePage = lazy(() =>
  import('@/modules/study-space/StudySpacePage').then((m) => ({ default: m.StudySpacePage })),
)
const StyleguidePage = lazy(() =>
  import('@/modules/styleguide/StyleguidePage').then((m) => ({ default: m.StyleguidePage })),
)
const WellnessPage = lazy(() =>
  import('@/modules/wellness/WellnessPage').then((m) => ({ default: m.WellnessPage })),
)
const WishlistPage = lazy(() =>
  import('@/modules/wishlist/WishlistPage').then((m) => ({ default: m.WishlistPage })),
)
const YearInReviewPage = lazy(() =>
  import('@/modules/year-in-review/YearInReviewPage').then((m) => ({
    default: m.YearInReviewPage,
  })),
)

function DynamicModuleRoute() {
  const { moduleId } = useParams()
  const mod = moduleId ? getModuleById(moduleId) : undefined
  if (!mod) return <Navigate to="/" replace />
  return <ModulePlaceholder module={mod} />
}

function PageLoader() {
  return (
    <div className="flex min-h-[40dvh] items-center justify-center">
      <div className="rounded-2xl border-2 border-cozy-border bg-cozy-cream/95 px-5 py-3 shadow-cozy-sm text-xs font-extrabold text-cozy-cocoa">
        Abriendo módulo...
      </div>
    </div>
  )
}

function AppRoutes() {
  const { isAuthenticated, loading } = useAuth()

  if (loading) {
    return (
      <div className="min-h-dvh flex items-center justify-center bg-cozy-sage text-cozy-cocoa">
        <div className="rounded-2xl border-2 border-cozy-border bg-cozy-cream px-6 py-4 shadow-cozy font-bold text-sm">
          Cargando CozyNotes...
        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <LoginPage />
  }

  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route element={<CozyLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/calendar" element={<MyCalendarPage />} />
          <Route path="/my-day" element={<MyDayPage />} />
          <Route path="/explore" element={<ExplorePage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/module/habit-tracker" element={<HabitTrackerPage />} />
          <Route path="/module/my-week" element={<MyWeekPage />} />
          <Route path="/module/goals" element={<GoalsPage />} />
          <Route path="/module/my-journal" element={<MyJournalPage />} />
          <Route path="/module/wellness" element={<WellnessPage />} />
          <Route path="/module/my-finances" element={<MyFinancesPage />} />
          <Route path="/module/study-space" element={<StudySpacePage />} />
          <Route path="/module/reading-nook" element={<ReadingNookPage />} />
          <Route path="/module/meal-planner" element={<MealPlannerPage />} />
          <Route path="/module/memories" element={<MemoriesPage />} />
          <Route path="/module/challenges" element={<ChallengesPage />} />
          <Route path="/module/wishlist" element={<WishlistPage />} />
          <Route path="/module/year-in-review" element={<YearInReviewPage />} />
          <Route path="/module/:moduleId" element={<DynamicModuleRoute />} />
        </Route>
        <Route path="/styleguide" element={<StyleguidePage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  )
}
