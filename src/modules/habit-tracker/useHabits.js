import { useCallback, useEffect, useState } from 'react'
import { format, parseISO, subDays, differenceInCalendarDays } from 'date-fns'

const HABITS_KEY = 'cozynotes_habits_v1'
const LOGS_KEY = 'cozynotes_habit_logs_v1'
const SYNC_EVENT = 'cozynotes:habits-updated'

function loadHabits() {
  try {
    const raw = window.localStorage.getItem(HABITS_KEY)
    if (raw) return JSON.parse(raw)
  } catch {
    // ignore
  }
  return [
    {
      id: 'default-habit-water',
      name: 'Beber agua',
      icon: 'droplets',
      tone: 'sage',
      created_at: new Date().toISOString(),
    },
  ]
}

function loadLogs() {
  try {
    const raw = window.localStorage.getItem(LOGS_KEY)
    if (raw) return JSON.parse(raw)
  } catch {
    // ignore
  }
  return []
}

function saveState(habits, logs) {
  try {
    window.localStorage.setItem(HABITS_KEY, JSON.stringify(habits))
    window.localStorage.setItem(LOGS_KEY, JSON.stringify(logs))
    window.dispatchEvent(new CustomEvent(SYNC_EVENT))
  } catch {
    // ignore
  }
}

export function calculateCurrentStreak(habitId, logs) {
  const dates = new Set(logs.filter((l) => l.habit_id === habitId).map((l) => l.log_date))
  if (dates.size === 0) return 0

  const today = new Date()
  const todayStr = format(today, 'yyyy-MM-dd')
  const yesterdayStr = format(subDays(today, 1), 'yyyy-MM-dd')

  let cursor = dates.has(todayStr) ? today : dates.has(yesterdayStr) ? subDays(today, 1) : null
  if (!cursor) return 0

  let streak = 0
  while (dates.has(format(cursor, 'yyyy-MM-dd'))) {
    streak += 1
    cursor = subDays(cursor, 1)
  }
  return streak
}

export function calculateBestStreak(habitId, logs) {
  const sortedDates = Array.from(
    new Set(logs.filter((l) => l.habit_id === habitId).map((l) => l.log_date)),
  ).sort()

  if (sortedDates.length === 0) return 0

  let best = 1
  let current = 1
  for (let i = 1; i < sortedDates.length; i += 1) {
    const diff = differenceInCalendarDays(parseISO(sortedDates[i]), parseISO(sortedDates[i - 1]))
    if (diff === 1) {
      current += 1
      if (current > best) best = current
    } else if (diff > 1) {
      current = 1
    }
  }
  return best
}

export function useHabits() {
  const [habits, setHabits] = useState(() => loadHabits())
  const [logs, setLogs] = useState(() => loadLogs())

  const refresh = useCallback(() => {
    setHabits(loadHabits())
    setLogs(loadLogs())
  }, [])

  useEffect(() => {
    window.addEventListener(SYNC_EVENT, refresh)
    window.addEventListener('storage', refresh)
    return () => {
      window.removeEventListener(SYNC_EVENT, refresh)
      window.removeEventListener('storage', refresh)
    }
  }, [refresh])

  const todayStr = format(new Date(), 'yyyy-MM-dd')

  const isCompletedOn = (habitId, dateStr = todayStr) =>
    logs.some((l) => l.habit_id === habitId && l.log_date === dateStr)

  const toggleHabitOn = (habitId, dateStr = todayStr) => {
    const currentLogs = loadLogs()
    const exists = currentLogs.some((l) => l.habit_id === habitId && l.log_date === dateStr)
    const nextLogs = exists
      ? currentLogs.filter((l) => !(l.habit_id === habitId && l.log_date === dateStr))
      : [
          ...currentLogs,
          {
            id: crypto.randomUUID(),
            habit_id: habitId,
            log_date: dateStr,
            created_at: new Date().toISOString(),
          },
        ]
    saveState(loadHabits(), nextLogs)
    setLogs(nextLogs)
  }

  const addHabit = ({ name, icon = 'droplets', tone = 'sage' }) => {
    const clean = name.trim()
    if (!clean) return { error: 'Escribe un nombre para el hábito.' }
    const created = {
      id: crypto.randomUUID(),
      name: clean,
      icon,
      tone,
      created_at: new Date().toISOString(),
    }
    const nextHabits = [...loadHabits(), created]
    saveState(nextHabits, loadLogs())
    setHabits(nextHabits)
    return { error: null }
  }

  const updateHabit = (id, patch) => {
    const nextHabits = loadHabits().map((h) =>
      h.id === id
        ? { ...h, ...patch, ...(patch.name !== undefined ? { name: patch.name.trim() } : {}) }
        : h,
    )
    saveState(nextHabits, loadLogs())
    setHabits(nextHabits)
  }

  const deleteHabit = (id) => {
    const nextHabits = loadHabits().filter((h) => h.id !== id)
    const nextLogs = loadLogs().filter((l) => l.habit_id !== id)
    saveState(nextHabits, nextLogs)
    setHabits(nextHabits)
    setLogs(nextLogs)
  }

  const completedTodayCount = habits.filter((h) => isCompletedOn(h.id, todayStr)).length

  return {
    habits,
    logs,
    todayStr,
    completedTodayCount,
    totalHabits: habits.length,
    isCompletedOn,
    toggleHabitOn,
    addHabit,
    updateHabit,
    deleteHabit,
  }
}
