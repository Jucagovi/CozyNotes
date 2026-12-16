import { useCallback, useEffect, useState } from 'react'
import { addDays, format, parseISO } from 'date-fns'

const LOCAL_KEY = 'cozynotes_tasks_v1'
const SYNC_EVENT = 'cozynotes:tasks-updated'

export const TASK_CATEGORIES = [
  { id: 'Personal', tone: 'pink' },
  { id: 'Trabajo', tone: 'lavender' },
  { id: 'Casa', tone: 'sage' },
  { id: 'Bienestar', tone: 'butter' },
  { id: 'Estudio', tone: 'peach' },
]

export const TASK_PRIORITIES = [
  { id: 'alta', label: 'Alta', tone: 'pink' },
  { id: 'media', label: 'Media', tone: 'butter' },
  { id: 'baja', label: 'Baja', tone: 'sage' },
]

function sortTasks(list) {
  return [...list].sort((a, b) => {
    if (a.completed !== b.completed) return a.completed ? 1 : -1
    if (a.position !== b.position) return a.position - b.position
    return new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  })
}

function loadTasks() {
  try {
    const raw = window.localStorage.getItem(LOCAL_KEY)
    if (raw) return sortTasks(JSON.parse(raw))
  } catch {
    // ignore storage errors
  }
  return []
}

function saveTasks(list) {
  try {
    window.localStorage.setItem(LOCAL_KEY, JSON.stringify(list))
    window.dispatchEvent(new CustomEvent(SYNC_EVENT))
  } catch {
    // ignore
  }
}

export function useTasks(dateStr) {
  const [allTasks, setAllTasks] = useState(() => loadTasks())

  const refresh = useCallback(() => {
    setAllTasks(loadTasks())
  }, [])

  useEffect(() => {
    window.addEventListener(SYNC_EVENT, refresh)
    window.addEventListener('storage', refresh)
    return () => {
      window.removeEventListener(SYNC_EVENT, refresh)
      window.removeEventListener('storage', refresh)
    }
  }, [refresh])

  const tasks = dateStr ? sortTasks(allTasks.filter((t) => t.due_date === dateStr)) : allTasks

  const addTask = ({
    title,
    due_date = dateStr || format(new Date(), 'yyyy-MM-dd'),
    priority = 'media',
    category = 'Personal',
  }) => {
    const cleanTitle = title.trim()
    if (!cleanTitle) return { error: 'Escribe un título para la tarea.' }

    const current = loadTasks()
    const sameDay = current.filter((t) => t.due_date === due_date)
    const minPos = sameDay.reduce((min, t) => Math.min(min, t.position ?? 0), 0)
    const now = new Date().toISOString()

    const created = {
      id: crypto.randomUUID(),
      title: cleanTitle,
      due_date,
      completed: false,
      priority,
      category,
      position: minPos - 1,
      created_at: now,
      updated_at: now,
    }

    const next = sortTasks([created, ...current])
    saveTasks(next)
    setAllTasks(next)
    return { error: null }
  }

  const updateTask = (id, patch) => {
    const current = loadTasks()
    const now = new Date().toISOString()
    const next = sortTasks(
      current.map((t) =>
        t.id === id
          ? {
              ...t,
              ...patch,
              ...(patch.title !== undefined ? { title: patch.title.trim() } : {}),
              updated_at: now,
            }
          : t,
      ),
    )
    saveTasks(next)
    setAllTasks(next)
  }

  const toggleTask = (task) => {
    updateTask(task.id, { completed: !task.completed })
  }

  const moveToNextDay = (task) => {
    const nextDate = format(addDays(parseISO(task.due_date), 1), 'yyyy-MM-dd')
    updateTask(task.id, { due_date: nextDate })
  }

  const reorderTask = (taskId, direction) => {
    const dayTasks = sortTasks(loadTasks().filter((t) => t.due_date === dateStr))
    const idx = dayTasks.findIndex((t) => t.id === taskId)
    const targetIdx = direction === 'up' ? idx - 1 : idx + 1
    if (idx < 0 || targetIdx < 0 || targetIdx >= dayTasks.length) return

    const reordered = [...dayTasks]
    const [moved] = reordered.splice(idx, 1)
    reordered.splice(targetIdx, 0, moved)

    const posMap = new Map(reordered.map((t, i) => [t.id, i]))
    const next = sortTasks(
      loadTasks().map((t) => (posMap.has(t.id) ? { ...t, position: posMap.get(t.id) } : t)),
    )
    saveTasks(next)
    setAllTasks(next)
  }

  const deleteTask = (id) => {
    const next = loadTasks().filter((t) => t.id !== id)
    saveTasks(next)
    setAllTasks(next)
  }

  const completedCount = tasks.filter((t) => t.completed).length

  return {
    tasks,
    allTasks,
    completedCount,
    totalCount: tasks.length,
    addTask,
    updateTask,
    toggleTask,
    moveToNextDay,
    reorderTask,
    deleteTask,
  }
}
