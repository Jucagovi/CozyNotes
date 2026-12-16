import { useCallback, useEffect, useState } from 'react'
import { addDays, format } from 'date-fns'
import { useAuth } from '@/context/AuthContext'
import { supabase } from '@/lib/supabase'

const LOCAL_KEY = 'cozynotes_countdowns_v1'

function sortCountdowns(list) {
  const todayStr = format(new Date(), 'yyyy-MM-dd')
  return [...list].sort((a, b) => {
    const aPast = a.target_date < todayStr
    const bPast = b.target_date < todayStr
    if (aPast !== bPast) return aPast ? 1 : -1
    return a.target_date.localeCompare(b.target_date)
  })
}

function loadLocalCountdowns() {
  try {
    const raw = window.localStorage.getItem(LOCAL_KEY)
    if (raw) return sortCountdowns(JSON.parse(raw))
  } catch {
    // ignore
  }
  const sampleDate = format(addDays(new Date(), 30), 'yyyy-MM-dd')
  return [
    {
      id: 'demo-countdown-1',
      title: 'Próxima escapada',
      target_date: sampleDate,
      icon: 'plane',
      tone: 'lavender',
      created_at: new Date().toISOString(),
    },
  ]
}

function saveLocalCountdowns(list) {
  try {
    window.localStorage.setItem(LOCAL_KEY, JSON.stringify(list))
  } catch {
    // ignore
  }
}

export function useCountdowns() {
  const { user, isDemoMode } = useAuth()
  const [countdowns, setCountdowns] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const useRemote = Boolean(supabase && user && !isDemoMode)

  const fetchCountdowns = useCallback(async () => {
    setLoading(true)
    setError(null)

    if (!useRemote) {
      setCountdowns(loadLocalCountdowns())
      setLoading(false)
      return
    }

    const { data, error: fetchError } = await supabase
      .from('countdowns')
      .select('*')
      .order('target_date', { ascending: true })

    if (fetchError) {
      setError(fetchError.message)
    } else {
      setCountdowns(sortCountdowns(data || []))
    }
    setLoading(false)
  }, [useRemote])

  useEffect(() => {
    void fetchCountdowns()
  }, [fetchCountdowns])

  const addCountdown = async ({ title, target_date, icon = 'gift', tone = 'lavender' }) => {
    const cleanTitle = title.trim()
    if (!cleanTitle || !target_date) {
      return { error: 'Indica un título y una fecha.' }
    }

    if (!useRemote) {
      const created = {
        id: crypto.randomUUID(),
        title: cleanTitle,
        target_date,
        icon,
        tone,
        created_at: new Date().toISOString(),
      }
      setCountdowns((prev) => {
        const next = sortCountdowns([...prev, created])
        saveLocalCountdowns(next)
        return next
      })
      return { error: null }
    }

    const { data, error: insertError } = await supabase
      .from('countdowns')
      .insert({
        user_id: user.id,
        title: cleanTitle,
        target_date,
        icon,
        tone,
      })
      .select()
      .single()

    if (insertError) return { error: insertError.message }
    setCountdowns((prev) => sortCountdowns([...prev, data]))
    return { error: null }
  }

  const updateCountdown = async (id, patch) => {
    const cleanPatch = {
      ...patch,
      ...(patch.title !== undefined ? { title: patch.title.trim() } : {}),
    }

    if (!useRemote) {
      setCountdowns((prev) => {
        const next = sortCountdowns(prev.map((c) => (c.id === id ? { ...c, ...cleanPatch } : c)))
        saveLocalCountdowns(next)
        return next
      })
      return { error: null }
    }

    const { data, error: updateError } = await supabase
      .from('countdowns')
      .update(cleanPatch)
      .eq('id', id)
      .select()
      .single()

    if (updateError) return { error: updateError.message }
    setCountdowns((prev) => sortCountdowns(prev.map((c) => (c.id === id ? data : c))))
    return { error: null }
  }

  const deleteCountdown = async (id) => {
    if (!useRemote) {
      setCountdowns((prev) => {
        const next = prev.filter((c) => c.id !== id)
        saveLocalCountdowns(next)
        return next
      })
      return { error: null }
    }

    const { error: deleteError } = await supabase.from('countdowns').delete().eq('id', id)
    if (deleteError) return { error: deleteError.message }
    setCountdowns((prev) => prev.filter((c) => c.id !== id))
    return { error: null }
  }

  return {
    countdowns,
    loading,
    error,
    addCountdown,
    updateCountdown,
    deleteCountdown,
    refresh: fetchCountdowns,
  }
}
