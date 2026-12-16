import { useState } from 'react'

const LOCAL_KEY = 'cozynotes_weekly_focus_v1'

function loadAll() {
  try {
    const raw = window.localStorage.getItem(LOCAL_KEY)
    if (raw) return JSON.parse(raw)
  } catch {
    // ignore
  }
  return {}
}

function saveAll(map) {
  try {
    window.localStorage.setItem(LOCAL_KEY, JSON.stringify(map))
  } catch {
    // ignore
  }
}

export function useWeeklyFocus(weekStartIso) {
  const [store, setStore] = useState(() => loadAll())

  const current = store[weekStartIso] || { focus: '', notes: '' }

  const updateWeekly = (patch) => {
    setStore((prev) => {
      const next = {
        ...prev,
        [weekStartIso]: {
          ...(prev[weekStartIso] || { focus: '', notes: '' }),
          ...patch,
          updated_at: new Date().toISOString(),
        },
      }
      saveAll(next)
      return next
    })
  }

  return {
    focus: current.focus,
    notes: current.notes,
    updateWeekly,
  }
}
