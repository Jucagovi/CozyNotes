import { useMemo, useState } from 'react'
import { isGoalCompleted } from '@/modules/goals/useGoals'
import { calculateBestStreak } from '@/modules/habit-tracker/useHabits'

const REVIEWS_KEY = 'cozynotes_year_reviews_v1'

function readLocal(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key)
    if (raw) return JSON.parse(raw)
  } catch {
    // ignore
  }
  return fallback
}

function saveReviews(map) {
  try {
    window.localStorage.setItem(REVIEWS_KEY, JSON.stringify(map))
  } catch {
    // ignore
  }
}

export function useYearReview(year) {
  const [reviewsStore, setReviewsStore] = useState(() => readLocal(REVIEWS_KEY, {}))
  const yearPrefix = `${year}-`

  const stats = useMemo(() => {
    const tasks = readLocal('cozynotes_tasks_v1', [])
    const habits = readLocal('cozynotes_habits_v1', [])
    const habitLogs = readLocal('cozynotes_habit_logs_v1', [])
    const goals = readLocal('cozynotes_goals_v1', [])
    const books = readLocal('cozynotes_books_v1', [])
    const journal = readLocal('cozynotes_journal_v1', [])
    const memories = readLocal('cozynotes_memories_v1', [])
    const sessions = readLocal('cozynotes_study_sessions_v1', [])
    const challenges = readLocal('cozynotes_challenges_v1', [])

    const tasksCompleted = tasks.filter(
      (t) => t.completed && (t.due_date || '').startsWith(yearPrefix),
    ).length

    const yearHabitLogs = habitLogs.filter((l) => (l.log_date || '').startsWith(yearPrefix))
    const bestHabitStreak = habits.reduce(
      (max, h) => Math.max(max, calculateBestStreak(h.id, yearHabitLogs)),
      0,
    )

    const yearGoals = goals.filter((g) => g.goal_year === year)
    const goalsCompleted = yearGoals.filter((g) => isGoalCompleted(g)).length

    const booksFinished = books.filter(
      (b) =>
        b.status === 'finished' &&
        ((b.finished_at || '').startsWith(yearPrefix) ||
          (!b.finished_at && (b.updated_at || '').startsWith(yearPrefix))),
    ).length

    const journalCount = journal.filter((e) => (e.entry_date || '').startsWith(yearPrefix)).length

    const yearMemories = memories.filter((m) => (m.memory_date || '').startsWith(yearPrefix))

    const studyMinutes = sessions
      .filter((s) => (s.session_date || '').startsWith(yearPrefix))
      .reduce((sum, s) => sum + Number(s.duration_minutes || 0), 0)

    const challengesCompleted = challenges.filter(
      (c) =>
        (c.start_date || '').startsWith(yearPrefix) &&
        (c.completed_days?.length || 0) >= c.duration_days,
    ).length

    return {
      tasksCompleted,
      habitCheckins: yearHabitLogs.length,
      bestHabitStreak,
      goalsCompleted,
      goalsTotal: yearGoals.length,
      booksFinished,
      journalCount,
      memoriesCount: yearMemories.length,
      featuredMemories: yearMemories.slice(0, 4),
      studyMinutes,
      challengesCompleted,
    }
  }, [year, yearPrefix])

  const reflection = reviewsStore[year] || {
    word_of_year: '',
    highlights: '',
    lessons: '',
    gratitude: '',
  }

  const updateReflection = (patch) => {
    setReviewsStore((prev) => {
      const next = {
        ...prev,
        [year]: {
          ...(prev[year] || { word_of_year: '', highlights: '', lessons: '', gratitude: '' }),
          ...patch,
          updated_at: new Date().toISOString(),
        },
      }
      saveReviews(next)
      return next
    })
  }

  return {
    stats,
    reflection,
    updateReflection,
  }
}
