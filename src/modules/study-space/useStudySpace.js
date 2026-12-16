import { useState } from 'react'
import { format } from 'date-fns'

const SESSIONS_KEY = 'cozynotes_study_sessions_v1'
const TASKS_KEY = 'cozynotes_study_tasks_v1'

function loadJson(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key)
    if (raw) return JSON.parse(raw)
  } catch {
    // ignore
  }
  return fallback
}

function saveJson(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // ignore
  }
}

export function useStudySpace() {
  const [sessions, setSessions] = useState(() => loadJson(SESSIONS_KEY, []))
  const [studyTasks, setStudyTasks] = useState(() => loadJson(TASKS_KEY, []))

  const todayStr = format(new Date(), 'yyyy-MM-dd')

  const addSession = ({ topic, duration_minutes }) => {
    const created = {
      id: crypto.randomUUID(),
      topic: topic?.trim() || 'Sesión de enfoque',
      duration_minutes: Math.max(1, Math.round(Number(duration_minutes) || 25)),
      session_date: todayStr,
      completed_at: new Date().toISOString(),
    }
    const next = [created, ...sessions]
    saveJson(SESSIONS_KEY, next)
    setSessions(next)
  }

  const deleteSession = (id) => {
    const next = sessions.filter((s) => s.id !== id)
    saveJson(SESSIONS_KEY, next)
    setSessions(next)
  }

  const addStudyTask = (title) => {
    const clean = title.trim()
    if (!clean) return
    const next = [
      ...studyTasks,
      { id: crypto.randomUUID(), title: clean, completed: false },
    ]
    saveJson(TASKS_KEY, next)
    setStudyTasks(next)
  }

  const toggleStudyTask = (id) => {
    const next = studyTasks.map((t) =>
      t.id === id ? { ...t, completed: !t.completed } : t,
    )
    saveJson(TASKS_KEY, next)
    setStudyTasks(next)
  }

  const deleteStudyTask = (id) => {
    const next = studyTasks.filter((t) => t.id !== id)
    saveJson(TASKS_KEY, next)
    setStudyTasks(next)
  }

  const clearCompletedTasks = () => {
    const next = studyTasks.filter((t) => !t.completed)
    saveJson(TASKS_KEY, next)
    setStudyTasks(next)
  }

  const todayMinutes = sessions
    .filter((s) => s.session_date === todayStr)
    .reduce((sum, s) => sum + Number(s.duration_minutes || 0), 0)

  const totalMinutes = sessions.reduce((sum, s) => sum + Number(s.duration_minutes || 0), 0)

  return {
    sessions,
    studyTasks,
    todayMinutes,
    totalMinutes,
    addSession,
    deleteSession,
    addStudyTask,
    toggleStudyTask,
    deleteStudyTask,
    clearCompletedTasks,
  }
}
