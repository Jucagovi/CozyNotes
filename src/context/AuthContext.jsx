import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { isSupabaseConfigured, supabase } from '@/lib/supabase'

const DEMO_STORAGE_KEY = 'cozynotes_demo_session'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [demoName, setDemoName] = useState(() => {
    try {
      return window.localStorage.getItem(DEMO_STORAGE_KEY)
    } catch {
      return null
    }
  })
  const [loading, setLoading] = useState(isSupabaseConfigured)

  useEffect(() => {
    if (!supabase) {
      setLoading(false)
      return
    }

    let mounted = true

    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return
      setUser(data.session?.user ?? null)
      setLoading(false)
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return
      setUser(session?.user ?? null)
      setLoading(false)
    })

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [])

  const signIn = async (email, password) => {
    if (!supabase) {
      return { error: 'Supabase no está configurado todavía en .env.local.' }
    }
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    return { error: error ? error.message : null }
  }

  const signUp = async (email, password, name) => {
    if (!supabase) {
      return { error: 'Supabase no está configurado todavía en .env.local.' }
    }
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: name?.trim() ? { data: { display_name: name.trim() } } : undefined,
    })
    return { error: error ? error.message : null }
  }

  const signOut = async () => {
    if (supabase && user) {
      await supabase.auth.signOut()
    }
    setUser(null)
    setDemoName(null)
    try {
      window.localStorage.removeItem(DEMO_STORAGE_KEY)
    } catch {
      // ignore storage errors
    }
  }

  const enterDemoMode = (name = 'Cozy') => {
    const clean = name.trim() || 'Cozy'
    setDemoName(clean)
    try {
      window.localStorage.setItem(DEMO_STORAGE_KEY, clean)
    } catch {
      // ignore storage errors
    }
  }

  const isDemoMode = !user && Boolean(demoName)
  const isAuthenticated = Boolean(user || demoName)

  const displayName = useMemo(() => {
    if (user) {
      const metaName = user.user_metadata?.display_name
      if (typeof metaName === 'string' && metaName.trim()) return metaName.trim()
      if (user.email) return user.email.split('@')[0]
    }
    return demoName || 'Cozy'
  }, [user, demoName])

  const value = {
    user,
    isDemoMode,
    isAuthenticated,
    displayName,
    loading,
    isSupabaseReady: isSupabaseConfigured,
    signIn,
    signUp,
    signOut,
    enterDemoMode,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth debe usarse dentro de AuthProvider')
  return ctx
}
