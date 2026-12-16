import { useCallback, useEffect, useState } from 'react'

const SETTINGS_KEY = 'cozynotes_user_settings_v1'
const SYNC_EVENT = 'cozynotes:settings-updated'

export const DEFAULT_WIDGET_VISIBILITY = {
  // Widgets principales del Home (visibles por defecto)
  calendar: true,
  countdown: true,
  clock: true,
  quote: true,
  tasks: true,
  habits: true,
  goals: true,
  quickNotes: true,
  appLauncher: true,
  // Ventanas de módulos fijables (ocultas por defecto hasta que las fijes)
  myWeek: false,
  myJournal: false,
  wellness: false,
  myFinances: false,
  studySpace: false,
  readingNook: false,
  mealPlanner: false,
  memories: false,
  challenges: false,
  wishlist: false,
  yearInReview: false,
  settingsWidget: false,
}

export const DEFAULT_SETTINGS = {
  display_name: '',
  planner_subtitle: 'Un pequeño avance cada día ♡',
  custom_quotes: [],
  visible_widgets: { ...DEFAULT_WIDGET_VISIBILITY },
}

export const CORE_WIDGET_LABELS = [
  { id: 'clock', label: 'Reloj Monitor Retro (2 cobayas)' },
  { id: 'quote', label: 'Frase del Día' },
  { id: 'calendar', label: 'Mi Calendario (Mini Calendario)' },
  { id: 'countdown', label: 'Cuenta Atrás' },
  { id: 'tasks', label: 'Mi Día (Tareas de Hoy)' },
  { id: 'habits', label: 'Hábitos Diarios' },
  { id: 'goals', label: 'Objetivos del Año' },
  { id: 'quickNotes', label: 'Notas Rápidas' },
  { id: 'appLauncher', label: 'Listado de acceso a los módulos' },
]

export const MODULE_WIDGET_LABELS = [
  { id: 'myWeek', label: 'Mi Semana' },
  { id: 'myJournal', label: 'Mi Diario' },
  { id: 'wellness', label: 'Bienestar' },
  { id: 'myFinances', label: 'Mis Finanzas' },
  { id: 'studySpace', label: 'Estudio (Pomodoro)' },
  { id: 'readingNook', label: 'Rincón de Lectura' },
  { id: 'mealPlanner', label: 'Planificador de Comidas' },
  { id: 'memories', label: 'Recuerdos' },
  { id: 'challenges', label: 'Retos' },
  { id: 'wishlist', label: 'Lista de Deseos' },
  { id: 'yearInReview', label: 'Resumen del Año' },
  { id: 'settingsWidget', label: 'Ajustes Rápidos' },
]

export const WIDGET_LABELS = [...CORE_WIDGET_LABELS, ...MODULE_WIDGET_LABELS]

function loadSettings() {
  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      return {
        ...DEFAULT_SETTINGS,
        ...parsed,
        visible_widgets: {
          ...DEFAULT_WIDGET_VISIBILITY,
          ...(parsed.visible_widgets || {}),
        },
      }
    }
  } catch {
    // ignore
  }
  return { ...DEFAULT_SETTINGS }
}

function saveSettings(next) {
  try {
    window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(next))
    window.dispatchEvent(new CustomEvent(SYNC_EVENT))
  } catch {
    // ignore
  }
}

export function exportAllCozyNotesData() {
  const payload = {
    app: 'CozyNotes',
    version: 1,
    exported_at: new Date().toISOString(),
    data: {},
  }

  for (let i = 0; i < window.localStorage.length; i += 1) {
    const key = window.localStorage.key(i)
    if (key && key.startsWith('cozynotes_')) {
      try {
        payload.data[key] = JSON.parse(window.localStorage.getItem(key))
      } catch {
        payload.data[key] = window.localStorage.getItem(key)
      }
    }
  }

  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  const datePart = new Date().toISOString().slice(0, 10)
  link.href = url
  link.download = `cozynotes-backup-${datePart}.json`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

export function importAllCozyNotesData(jsonText) {
  try {
    const parsed = JSON.parse(jsonText)
    if (!parsed || parsed.app !== 'CozyNotes' || typeof parsed.data !== 'object') {
      return { error: 'El fichero no parece ser una copia de seguridad válida de CozyNotes.' }
    }

    Object.entries(parsed.data).forEach(([key, value]) => {
      if (!key.startsWith('cozynotes_')) return
      const serialized = typeof value === 'string' ? value : JSON.stringify(value)
      window.localStorage.setItem(key, serialized)
    })

    window.dispatchEvent(new CustomEvent(SYNC_EVENT))
    return { error: null }
  } catch {
    return { error: 'No se pudo leer el archivo JSON. Comprueba que no esté dañado.' }
  }
}

export function useUserSettings() {
  const [settings, setSettings] = useState(() => loadSettings())

  const refresh = useCallback(() => {
    setSettings(loadSettings())
  }, [])

  useEffect(() => {
    window.addEventListener(SYNC_EVENT, refresh)
    window.addEventListener('storage', refresh)
    return () => {
      window.removeEventListener(SYNC_EVENT, refresh)
      window.removeEventListener('storage', refresh)
    }
  }, [refresh])

  const updateSettings = (patch) => {
    const current = loadSettings()
    const next = {
      ...current,
      ...patch,
      visible_widgets: patch.visible_widgets
        ? { ...current.visible_widgets, ...patch.visible_widgets }
        : current.visible_widgets,
    }
    saveSettings(next)
    setSettings(next)
  }

  const toggleWidget = (widgetId) => {
    updateSettings({
      visible_widgets: {
        [widgetId]: !settings.visible_widgets[widgetId],
      },
    })
  }

  const resetWidgetsToDefault = () => {
    updateSettings({ visible_widgets: { ...DEFAULT_WIDGET_VISIBILITY } })
  }

  const showAllWidgets = () => {
    const allTrue = Object.fromEntries(WIDGET_LABELS.map((w) => [w.id, true]))
    updateSettings({ visible_widgets: allTrue })
  }

  const addCustomQuote = (quote) => {
    const clean = quote.trim()
    if (!clean) return
    const nextQuotes = [...(settings.custom_quotes || []), clean]
    updateSettings({ custom_quotes: nextQuotes })
  }

  const removeCustomQuote = (index) => {
    const nextQuotes = (settings.custom_quotes || []).filter((_, i) => i !== index)
    updateSettings({ custom_quotes: nextQuotes })
  }

  return {
    settings,
    updateSettings,
    toggleWidget,
    resetWidgetsToDefault,
    showAllWidgets,
    addCustomQuote,
    removeCustomQuote,
  }
}
