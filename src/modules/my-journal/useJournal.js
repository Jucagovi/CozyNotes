import { useCallback, useEffect, useState } from 'react'
import { format } from 'date-fns'

const LOCAL_KEY = 'cozynotes_journal_v1'
const SYNC_EVENT = 'cozynotes:journal-updated'

export const JOURNAL_MOODS = [
  { id: 'feliz', label: 'Feliz', emoji: '☀️', tone: 'butter' },
  { id: 'tranquila', label: 'Tranquila', emoji: '🌿', tone: 'sage' },
  { id: 'agradecida', label: 'Agradecida', emoji: '🩷', tone: 'pink' },
  { id: 'inspirada', label: 'Inspirada', emoji: '✨', tone: 'lavender' },
  { id: 'cansada', label: 'Cansada', emoji: '🌙', tone: 'peach' },
  { id: 'sensible', label: 'Sensible', emoji: '🌧️', tone: 'cream' },
]

export function getMoodMeta(moodId) {
  return JOURNAL_MOODS.find((m) => m.id === moodId) || JOURNAL_MOODS[1]
}

function sortEntries(list) {
  return [...list].sort((a, b) => {
    const d = b.entry_date.localeCompare(a.entry_date)
    if (d !== 0) return d
    return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
  })
}

function loadEntries() {
  try {
    const raw = window.localStorage.getItem(LOCAL_KEY)
    if (raw) return sortEntries(JSON.parse(raw))
  } catch {
    // ignore
  }
  return []
}

function saveEntries(list) {
  try {
    window.localStorage.setItem(LOCAL_KEY, JSON.stringify(list))
    window.dispatchEvent(new CustomEvent(SYNC_EVENT))
  } catch {
    // ignore
  }
}

export function parseTagsInput(raw) {
  return Array.from(
    new Set(
      raw
        .split(',')
        .map((t) => t.trim().toLowerCase())
        .filter(Boolean),
    ),
  )
}

export function useJournal() {
  const [entries, setEntries] = useState(() => loadEntries())

  const refresh = useCallback(() => {
    setEntries(loadEntries())
  }, [])

  useEffect(() => {
    window.addEventListener(SYNC_EVENT, refresh)
    window.addEventListener('storage', refresh)
    return () => {
      window.removeEventListener(SYNC_EVENT, refresh)
      window.removeEventListener('storage', refresh)
    }
  }, [refresh])

  const addEntry = ({
    entry_date = format(new Date(), 'yyyy-MM-dd'),
    title = '',
    content,
    mood = 'tranquila',
    tags = [],
  }) => {
    const cleanContent = content.trim()
    if (!cleanContent) return { error: 'Escribe algo en tu entrada antes de guardar.' }

    const now = new Date().toISOString()
    const created = {
      id: crypto.randomUUID(),
      entry_date,
      title: title.trim(),
      content: cleanContent,
      mood,
      tags,
      created_at: now,
      updated_at: now,
    }
    const next = sortEntries([created, ...loadEntries()])
    saveEntries(next)
    setEntries(next)
    return { error: null, entry: created }
  }

  const updateEntry = (id, patch) => {
    const now = new Date().toISOString()
    const next = sortEntries(
      loadEntries().map((e) =>
        e.id === id
          ? {
              ...e,
              ...patch,
              ...(patch.title !== undefined ? { title: patch.title.trim() } : {}),
              ...(patch.content !== undefined ? { content: patch.content.trim() } : {}),
              updated_at: now,
            }
          : e,
      ),
    )
    saveEntries(next)
    setEntries(next)
  }

  const deleteEntry = (id) => {
    const next = loadEntries().filter((e) => e.id !== id)
    saveEntries(next)
    setEntries(next)
  }

  const allTags = Array.from(new Set(entries.flatMap((e) => e.tags || []))).sort()

  return {
    entries,
    allTags,
    addEntry,
    updateEntry,
    deleteEntry,
  }
}
