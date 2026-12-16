import { useCallback, useEffect, useState } from 'react'
import { useAuth } from '@/context/AuthContext'
import { supabase } from '@/lib/supabase'

const LOCAL_KEY = 'cozynotes_quick_notes_v1'

function sortNotes(list) {
  return [...list].sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1
    return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
  })
}

function loadLocalNotes() {
  try {
    const raw = window.localStorage.getItem(LOCAL_KEY)
    if (raw) return sortNotes(JSON.parse(raw))
  } catch {
    // ignore storage errors
  }
  const now = new Date().toISOString()
  return [
    {
      id: 'demo-note-1',
      title: 'Bienvenida',
      content: 'Apunta aquí tus ideas rápidas, listas o recordatorios del día ♡',
      pinned: true,
      tone: 'peach',
      created_at: now,
      updated_at: now,
    },
  ]
}

function saveLocalNotes(list) {
  try {
    window.localStorage.setItem(LOCAL_KEY, JSON.stringify(list))
  } catch {
    // ignore
  }
}

export function useQuickNotes() {
  const { user, isDemoMode } = useAuth()
  const [notes, setNotes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const useRemote = Boolean(supabase && user && !isDemoMode)

  const fetchNotes = useCallback(async () => {
    setLoading(true)
    setError(null)

    if (!useRemote) {
      setNotes(loadLocalNotes())
      setLoading(false)
      return
    }

    const { data, error: fetchError } = await supabase
      .from('quick_notes')
      .select('*')
      .order('pinned', { ascending: false })
      .order('updated_at', { ascending: false })

    if (fetchError) {
      setError(fetchError.message)
    } else {
      setNotes(sortNotes(data || []))
    }
    setLoading(false)
  }, [useRemote])

  useEffect(() => {
    void fetchNotes()
  }, [fetchNotes])

  const addNote = async ({ title = '', content, pinned = false, tone = 'peach' }) => {
    const cleanContent = content.trim()
    if (!cleanContent) return { error: 'La nota no puede estar vacía.' }

    if (!useRemote) {
      const now = new Date().toISOString()
      const created = {
        id: crypto.randomUUID(),
        title: title.trim(),
        content: cleanContent,
        pinned,
        tone,
        created_at: now,
        updated_at: now,
      }
      setNotes((prev) => {
        const next = sortNotes([created, ...prev])
        saveLocalNotes(next)
        return next
      })
      return { error: null }
    }

    const { data, error: insertError } = await supabase
      .from('quick_notes')
      .insert({
        user_id: user.id,
        title: title.trim(),
        content: cleanContent,
        pinned,
        tone,
      })
      .select()
      .single()

    if (insertError) return { error: insertError.message }
    setNotes((prev) => sortNotes([data, ...prev]))
    return { error: null }
  }

  const updateNote = async (id, patch) => {
    const now = new Date().toISOString()
    const cleanPatch = {
      ...patch,
      ...(patch.title !== undefined ? { title: patch.title.trim() } : {}),
      ...(patch.content !== undefined ? { content: patch.content.trim() } : {}),
      updated_at: now,
    }

    if (!useRemote) {
      setNotes((prev) => {
        const next = sortNotes(prev.map((n) => (n.id === id ? { ...n, ...cleanPatch } : n)))
        saveLocalNotes(next)
        return next
      })
      return { error: null }
    }

    const { data, error: updateError } = await supabase
      .from('quick_notes')
      .update(cleanPatch)
      .eq('id', id)
      .select()
      .single()

    if (updateError) return { error: updateError.message }
    setNotes((prev) => sortNotes(prev.map((n) => (n.id === id ? data : n))))
    return { error: null }
  }

  const togglePin = async (note) => {
    return updateNote(note.id, { pinned: !note.pinned })
  }

  const deleteNote = async (id) => {
    if (!useRemote) {
      setNotes((prev) => {
        const next = prev.filter((n) => n.id !== id)
        saveLocalNotes(next)
        return next
      })
      return { error: null }
    }

    const { error: deleteError } = await supabase.from('quick_notes').delete().eq('id', id)
    if (deleteError) return { error: deleteError.message }
    setNotes((prev) => prev.filter((n) => n.id !== id))
    return { error: null }
  }

  return {
    notes,
    loading,
    error,
    addNote,
    updateNote,
    togglePin,
    deleteNote,
    refresh: fetchNotes,
  }
}
