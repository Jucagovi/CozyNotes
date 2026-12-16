import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim()
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim()

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
    supabaseAnonKey &&
    !supabaseUrl.includes('tu-proyecto.supabase.co') &&
    !supabaseAnonKey.includes('tu-clave-anon-publica'),
)

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null

export async function testSupabaseConnection() {
  if (!supabase) {
    return {
      ok: false,
      message: 'Faltan las credenciales en .env.local (VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY).',
    }
  }

  try {
    const { error } = await supabase.auth.getSession()
    if (error) {
      return { ok: false, message: `Error de conexión con Supabase: ${error.message}` }
    }
    return { ok: true, message: 'Conexión con Supabase verificada correctamente.' }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error desconocido'
    return { ok: false, message: `No se pudo conectar con Supabase: ${message}` }
  }
}
