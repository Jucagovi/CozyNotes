import { useCallback, useEffect, useState } from 'react'

const LOCAL_KEY = 'cozynotes_goals_v1'
const SYNC_EVENT = 'cozynotes:goals-updated'

export const GOAL_CATEGORIES = [
  { id: 'Personal', tone: 'pink' },
  { id: 'Salud', tone: 'sage' },
  { id: 'Carrera', tone: 'lavender' },
  { id: 'Finanzas', tone: 'butter' },
  { id: 'Creatividad', tone: 'peach' },
  { id: 'Viajes', tone: 'sage' },
]

export function getGoalCategoryTone(categoryId) {
  return GOAL_CATEGORIES.find((c) => c.id === categoryId)?.tone || 'butter'
}

export function getGoalProgress(goal) {
  const milestones = goal.milestones || []
  if (milestones.length === 0) return goal.completed ? 100 : 0
  const done = milestones.filter((m) => m.completed).length
  return Math.round((done / milestones.length) * 100)
}

export function isGoalCompleted(goal) {
  const milestones = goal.milestones || []
  if (milestones.length === 0) return Boolean(goal.completed)
  return milestones.every((m) => m.completed)
}

function loadGoals() {
  try {
    const raw = window.localStorage.getItem(LOCAL_KEY)
    if (raw) return JSON.parse(raw)
  } catch {
    // ignore
  }
  return []
}

function saveGoals(list) {
  try {
    window.localStorage.setItem(LOCAL_KEY, JSON.stringify(list))
    window.dispatchEvent(new CustomEvent(SYNC_EVENT))
  } catch {
    // ignore
  }
}

export function useGoals(filterYear) {
  const [allGoals, setAllGoals] = useState(() => loadGoals())

  const refresh = useCallback(() => {
    setAllGoals(loadGoals())
  }, [])

  useEffect(() => {
    window.addEventListener(SYNC_EVENT, refresh)
    window.addEventListener('storage', refresh)
    return () => {
      window.removeEventListener(SYNC_EVENT, refresh)
      window.removeEventListener('storage', refresh)
    }
  }, [refresh])

  const goals = filterYear ? allGoals.filter((g) => g.goal_year === filterYear) : allGoals

  const addGoal = ({
    title,
    category = 'Personal',
    goal_year = new Date().getFullYear(),
    target_date = '',
  }) => {
    const clean = title.trim()
    if (!clean) return { error: 'Escribe un título para el objetivo.' }

    const now = new Date().toISOString()
    const created = {
      id: crypto.randomUUID(),
      title: clean,
      category,
      goal_year,
      target_date,
      tone: getGoalCategoryTone(category),
      completed: false,
      milestones: [],
      created_at: now,
      updated_at: now,
    }

    const next = [created, ...loadGoals()]
    saveGoals(next)
    setAllGoals(next)
    return { error: null }
  }

  const updateGoal = (id, patch) => {
    const now = new Date().toISOString()
    const next = loadGoals().map((g) =>
      g.id === id
        ? {
            ...g,
            ...patch,
            ...(patch.title !== undefined ? { title: patch.title.trim() } : {}),
            ...(patch.category !== undefined ? { tone: getGoalCategoryTone(patch.category) } : {}),
            updated_at: now,
          }
        : g,
    )
    saveGoals(next)
    setAllGoals(next)
  }

  const toggleGoalDirect = (goal) => {
    updateGoal(goal.id, { completed: !goal.completed })
  }

  const deleteGoal = (id) => {
    const next = loadGoals().filter((g) => g.id !== id)
    saveGoals(next)
    setAllGoals(next)
  }

  const addMilestone = (goalId, title) => {
    const clean = title.trim()
    if (!clean) return
    const next = loadGoals().map((g) => {
      if (g.id !== goalId) return g
      const milestones = [
        ...(g.milestones || []),
        { id: crypto.randomUUID(), title: clean, completed: false },
      ]
      return {
        ...g,
        milestones,
        completed: milestones.every((m) => m.completed),
        updated_at: new Date().toISOString(),
      }
    })
    saveGoals(next)
    setAllGoals(next)
  }

  const toggleMilestone = (goalId, milestoneId) => {
    const next = loadGoals().map((g) => {
      if (g.id !== goalId) return g
      const milestones = (g.milestones || []).map((m) =>
        m.id === milestoneId ? { ...m, completed: !m.completed } : m,
      )
      return {
        ...g,
        milestones,
        completed: milestones.length > 0 && milestones.every((m) => m.completed),
        updated_at: new Date().toISOString(),
      }
    })
    saveGoals(next)
    setAllGoals(next)
  }

  const deleteMilestone = (goalId, milestoneId) => {
    const next = loadGoals().map((g) => {
      if (g.id !== goalId) return g
      const milestones = (g.milestones || []).filter((m) => m.id !== milestoneId)
      return {
        ...g,
        milestones,
        completed: milestones.length > 0 ? milestones.every((m) => m.completed) : g.completed,
        updated_at: new Date().toISOString(),
      }
    })
    saveGoals(next)
    setAllGoals(next)
  }

  const completedCount = goals.filter((g) => isGoalCompleted(g)).length

  return {
    goals,
    allGoals,
    completedCount,
    totalCount: goals.length,
    addGoal,
    updateGoal,
    toggleGoalDirect,
    deleteGoal,
    addMilestone,
    toggleMilestone,
    deleteMilestone,
  }
}
