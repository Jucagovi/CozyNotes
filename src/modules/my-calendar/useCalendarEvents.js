import { useCallback, useEffect, useState } from 'react'

const LOCAL_KEY = 'cozynotes_calendar_events_v1'
const SYNC_EVENT = 'cozynotes:calendar-events-updated'

export const EVENT_TONES = [
  { id: 'pink', label: 'Rosa', bg: 'bg-cozy-pink', soft: 'bg-cozy-pink-soft' },
  { id: 'sage', label: 'Salvia', bg: 'bg-cozy-sage', soft: 'bg-cozy-sage-soft' },
  { id: 'lavender', label: 'Lavanda', bg: 'bg-cozy-lavender', soft: 'bg-cozy-lavender/60' },
  { id: 'butter', label: 'Mantequilla', bg: 'bg-cozy-butter', soft: 'bg-cozy-butter/65' },
  { id: 'peach', label: 'Melocotón', bg: 'bg-cozy-peach', soft: 'bg-cozy-peach/60' },
]

export function getEventTone(toneId) {
  return EVENT_TONES.find((t) => t.id === toneId) || EVENT_TONES[0]
}

function sortEvents(list) {
  return [...list].sort((a, b) => {
    const dateCmp = a.event_date.localeCompare(b.event_date)
    if (dateCmp !== 0) return dateCmp
    return (a.event_time || '99:99').localeCompare(b.event_time || '99:99')
  })
}

function loadEvents() {
  try {
    const raw = window.localStorage.getItem(LOCAL_KEY)
    if (raw) return sortEvents(JSON.parse(raw))
  } catch {
    // ignore
  }
  return []
}

function saveEvents(list) {
  try {
    window.localStorage.setItem(LOCAL_KEY, JSON.stringify(list))
    window.dispatchEvent(new CustomEvent(SYNC_EVENT))
  } catch {
    // ignore
  }
}

export function useCalendarEvents() {
  const [events, setEvents] = useState(() => loadEvents())

  const refresh = useCallback(() => {
    setEvents(loadEvents())
  }, [])

  useEffect(() => {
    window.addEventListener(SYNC_EVENT, refresh)
    window.addEventListener('storage', refresh)
    return () => {
      window.removeEventListener(SYNC_EVENT, refresh)
      window.removeEventListener('storage', refresh)
    }
  }, [refresh])

  const getEventsForDate = (dateStr) => events.filter((e) => e.event_date === dateStr)

  const addEvent = ({ title, event_date, event_time = '', tone = 'pink', notes = '' }) => {
    const cleanTitle = title.trim()
    if (!cleanTitle || !event_date) return { error: 'Indica un título y una fecha.' }

    const now = new Date().toISOString()
    const created = {
      id: crypto.randomUUID(),
      title: cleanTitle,
      event_date,
      event_time: event_time.trim(),
      tone,
      notes: notes.trim(),
      created_at: now,
      updated_at: now,
    }
    const next = sortEvents([...loadEvents(), created])
    saveEvents(next)
    setEvents(next)
    return { error: null }
  }

  const updateEvent = (id, patch) => {
    const now = new Date().toISOString()
    const next = sortEvents(
      loadEvents().map((e) =>
        e.id === id
          ? {
              ...e,
              ...patch,
              ...(patch.title !== undefined ? { title: patch.title.trim() } : {}),
              ...(patch.notes !== undefined ? { notes: patch.notes.trim() } : {}),
              updated_at: now,
            }
          : e,
      ),
    )
    saveEvents(next)
    setEvents(next)
  }

  const deleteEvent = (id) => {
    const next = loadEvents().filter((e) => e.id !== id)
    saveEvents(next)
    setEvents(next)
  }

  return {
    events,
    getEventsForDate,
    addEvent,
    updateEvent,
    deleteEvent,
  }
}
