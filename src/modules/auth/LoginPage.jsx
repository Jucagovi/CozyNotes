import { useState } from 'react'
import { Heart, KeyRound, Mail, Sparkles, User as UserIcon } from 'lucide-react'
import cozyBgDesktop from '@/assets/cozy-bg-desktop.jpg'
import { CozyBadge, CozyButton, CozyWindow } from '@/components/ui'
import { useAuth } from '@/context/AuthContext'

export function LoginPage() {
  const { signIn, signUp, enterDemoMode, isSupabaseReady } = useAuth()
  const [mode, setMode] = useState('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [feedback, setFeedback] = useState(null)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setFeedback(null)
    setSubmitting(true)

    const result =
      mode === 'login'
        ? await signIn(email.trim(), password)
        : await signUp(email.trim(), password, name)

    setSubmitting(false)

    if (result.error) {
      setFeedback({ type: 'error', text: result.error })
    } else if (mode === 'signup') {
      setFeedback({
        type: 'success',
        text: 'Cuenta creada. Si tienes confirmación por correo activa en Supabase, revisa tu bandeja de entrada.',
      })
    }
  }

  return (
    <div
      className="min-h-dvh w-full bg-cover bg-center bg-fixed flex items-center justify-center p-4"
      style={{ backgroundImage: `url(${cozyBgDesktop})` }}
    >
      <div className="w-full max-w-md">
        <CozyWindow
          title={mode === 'login' ? 'Bienvenida a CozyNotes' : 'Crear cuenta en CozyNotes'}
          headerTone="pink"
          icon={<Heart className="h-4 w-4 fill-cozy-cream" />}
          showWindowControls={true}
        >
          <div className="flex flex-col items-center text-center mb-5">
            <img
              src="./pwa-icon-512.png"
              alt="CozyNotes"
              className="h-20 w-20 rounded-2xl border-2 border-cozy-border shadow-cozy-sm mb-3 object-cover"
            />
            <h1 className="font-pixel text-2xl text-cozy-cocoa">CozyNotes</h1>
            <p className="text-xs font-semibold text-cozy-cocoa-light mt-1">
              Tu pequeño espacio acogedor para organizar tus días ♡
            </p>
          </div>

          {!isSupabaseReady && (
            <div className="mb-4 rounded-xl border border-cozy-border/40 bg-cozy-butter/65 p-3 text-xs text-cozy-cocoa space-y-2">
              <div className="flex items-center gap-1.5 font-bold">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Supabase aún no configurado en .env.local</span>
              </div>
              <p className="text-cozy-cocoa-light leading-relaxed">
                Puedes probar todo el Dashboard y el diseño responsive ahora mismo en modo vista
                previa local.
              </p>
              <CozyButton
                variant="primary"
                size="sm"
                className="w-full"
                onClick={() => enterDemoMode(name || 'Cariño')}
              >
                Entrar en modo vista previa local →
              </CozyButton>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3">
            {mode === 'signup' && (
              <label className="block text-xs font-bold text-cozy-cocoa">
                Tu nombre (para el saludo)
                <div className="mt-1 flex items-center gap-2 rounded-xl border-2 border-cozy-border/60 bg-white px-3 py-2 focus-within:border-cozy-border">
                  <UserIcon className="h-4 w-4 text-cozy-cocoa-light shrink-0" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ej. Laura"
                    className="w-full bg-transparent text-sm text-cozy-cocoa outline-none"
                  />
                </div>
              </label>
            )}

            <label className="block text-xs font-bold text-cozy-cocoa">
              Correo electrónico
              <div className="mt-1 flex items-center gap-2 rounded-xl border-2 border-cozy-border/60 bg-white px-3 py-2 focus-within:border-cozy-border">
                <Mail className="h-4 w-4 text-cozy-cocoa-light shrink-0" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="tu@correo.com"
                  className="w-full bg-transparent text-sm text-cozy-cocoa outline-none"
                />
              </div>
            </label>

            <label className="block text-xs font-bold text-cozy-cocoa">
              Contraseña
              <div className="mt-1 flex items-center gap-2 rounded-xl border-2 border-cozy-border/60 bg-white px-3 py-2 focus-within:border-cozy-border">
                <KeyRound className="h-4 w-4 text-cozy-cocoa-light shrink-0" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-transparent text-sm text-cozy-cocoa outline-none"
                />
              </div>
            </label>

            {feedback && (
              <div
                className={`rounded-xl border p-2.5 text-xs font-semibold ${
                  feedback.type === 'error'
                    ? 'border-[#d47a7a] bg-cozy-pink-soft text-[#8b3232]'
                    : 'border-cozy-sage-dark bg-cozy-sage-soft text-cozy-forest'
                }`}
              >
                {feedback.text}
              </div>
            )}

            <CozyButton
              type="submit"
              variant="primary"
              className="w-full mt-2"
              disabled={submitting || !isSupabaseReady}
            >
              {submitting
                ? 'Conectando...'
                : mode === 'login'
                  ? 'Entrar a mi espacio'
                  : 'Crear cuenta privada'}
            </CozyButton>
          </form>

          <div className="mt-4 pt-3 border-t border-cozy-border/15 flex items-center justify-between text-xs">
            <CozyBadge tone="sage">Acceso privado</CozyBadge>
            <button
              type="button"
              onClick={() => {
                setMode((m) => (m === 'login' ? 'signup' : 'login'))
                setFeedback(null)
              }}
              className="font-bold text-cozy-cocoa underline decoration-dotted hover:text-cozy-cocoa-light cursor-pointer"
            >
              {mode === 'login' ? 'Crear cuenta nueva' : 'Ya tengo cuenta'}
            </button>
          </div>
        </CozyWindow>
      </div>
    </div>
  )
}
