import { useState } from 'react'

const LOCAL_KEY = 'cozynotes_wellness_v1'

export const WELLNESS_MOODS = [
  { id: 'radiante', label: 'Radiante', emoji: '☀️', tone: 'butter' },
  { id: 'tranquila', label: 'Tranquila', emoji: '🌿', tone: 'sage' },
  { id: 'normal', label: 'Normal', emoji: '☁️', tone: 'cream' },
  { id: 'cansada', label: 'Cansada', emoji: '🌙', tone: 'lavender' },
  { id: 'estresada', label: 'Estresada', emoji: '🌧️', tone: 'pink' },
]

export const SELFCARE_OPTIONS = [
  'Paseo / aire fresco',
  'Skincare',
  'Estiramientos',
  'Descanso sin pantallas',
  'Infusión o té calentito',
  'Mimos a las cobayas',
]

export const DEFAULT_LOG = {
  water_glasses: 0,
  sleep_hours: 7.5,
  mood: 'tranquila',
  energy: 3,
  selfcare_items: [],
  notes: '',
}

export function getWellnessMood(moodId) {
  return WELLNESS_MOODS.find((m) => m.id === moodId) || WELLNESS_MOODS[1]
}

function loadStore() {
  try {
    const raw = window.localStorage.getItem(LOCAL_KEY)
    if (raw) return JSON.parse(raw)
  } catch {
    // ignore
  }
  return {}
}

function saveStore(map) {
  try {
    window.localStorage.setItem(LOCAL_KEY, JSON.stringify(map))
  } catch {
    // ignore
  }
}

export function useWellness(dateStr) {
  const [store, setStore] = useState(() => loadStore())

  const log = store[dateStr] ? { ...DEFAULT_LOG, ...store[dateStr] } : { ...DEFAULT_LOG }

  const updateLog = (patch) => {
    setStore((prev) => {
      const next = {
        ...prev,
        [dateStr]: {
          ...DEFAULT_LOG,
          ...(prev[dateStr] || {}),
          ...patch,
          log_date: dateStr,
          updated_at: new Date().toISOString(),
        },
      }
      saveStore(next)
      return next
    })
  }

  const toggleSelfcare = (item) => {
    const current = log.selfcare_items || []
    const next = current.includes(item)
      ? current.filter((i) => i !== item)
      : [...current, item]
    updateLog({ selfcare_items: next })
  }

  return {
    log,
    allLogs: store,
    updateLog,
    toggleSelfcare,
  }
}
