import { useState } from 'react'
import { Check, Heart, Pencil, RefreshCw } from 'lucide-react'
import { CozyWindow } from '@/components/ui'
import { useUserSettings } from '@/modules/settings/useUserSettings'

const DEFAULT_QUOTES = [
  'Haz de hoy una página que merezca releerse.',
  'Pequeños pasos cada día construyen grandes sueños.',
  'Respira hondo: lo estás haciendo mucho mejor de lo que crees.',
  'Cuida tu ritmo, florecer también lleva tiempo.',
  'Hoy es un buen día para ser amable contigo misma.',
]

const STORAGE_KEY = 'cozynotes_custom_quote'

export function DailyQuoteWidget() {
  const { settings } = useUserSettings()
  const quotePool =
    settings.custom_quotes && settings.custom_quotes.length > 0
      ? [...settings.custom_quotes, ...DEFAULT_QUOTES]
      : DEFAULT_QUOTES

  const [quoteIndex, setQuoteIndex] = useState(0)
  const [customQuote, setCustomQuote] = useState(() => {
    try {
      return window.localStorage.getItem(STORAGE_KEY) || ''
    } catch {
      return ''
    }
  })
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState('')

  const activeQuote = customQuote || quotePool[quoteIndex % quotePool.length]

  const handleShuffle = () => {
    setCustomQuote('')
    try {
      window.localStorage.removeItem(STORAGE_KEY)
    } catch {
      // ignore
    }
    setQuoteIndex((i) => (i + 1) % quotePool.length)
  }

  const startEdit = () => {
    setDraft(activeQuote)
    setEditing(true)
  }

  const saveEdit = () => {
    const clean = draft.trim()
    setCustomQuote(clean)
    try {
      if (clean) window.localStorage.setItem(STORAGE_KEY, clean)
      else window.localStorage.removeItem(STORAGE_KEY)
    } catch {
      // ignore
    }
    setEditing(false)
  }

  return (
    <CozyWindow
      title="Frase del Día"
      headerTone="pink"
      icon={<Heart className="h-4 w-4 fill-cozy-cream" />}
      headerRight={
        <div className="flex items-center gap-1 mr-1">
          <button
            type="button"
            onClick={handleShuffle}
            title="Cambiar frase"
            aria-label="Cambiar frase"
            className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-cozy-border/50 bg-cozy-cream/90 text-cozy-cocoa hover:bg-white cursor-pointer"
          >
            <RefreshCw className="h-3 w-3" />
          </button>
          <button
            type="button"
            onClick={editing ? saveEdit : startEdit}
            title={editing ? 'Guardar frase' : 'Editar frase'}
            aria-label={editing ? 'Guardar frase' : 'Editar frase'}
            className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-cozy-border/50 bg-cozy-cream/90 text-cozy-cocoa hover:bg-white cursor-pointer"
          >
            {editing ? <Check className="h-3 w-3" /> : <Pencil className="h-3 w-3" />}
          </button>
        </div>
      }
      className="h-full"
    >
      {editing ? (
        <div className="space-y-2">
          <textarea
            rows={2}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Escribe tu frase favorita..."
            className="w-full resize-none rounded-xl border border-cozy-border/50 bg-white p-2 text-sm text-cozy-cocoa outline-none focus:border-cozy-border"
            autoFocus
          />
          <div className="flex justify-end gap-2 text-xs">
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="px-2 py-1 font-bold text-cozy-cocoa-light hover:text-cozy-cocoa cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={saveEdit}
              className="rounded-full border border-cozy-border bg-cozy-sage px-3 py-1 font-bold text-cozy-cocoa cursor-pointer"
            >
              Guardar
            </button>
          </div>
        </div>
      ) : (
        <div className="flex h-full min-h-[84px] items-center justify-center px-2 text-center">
          <p className="font-hand text-2xl sm:text-[26px] leading-snug text-cozy-cocoa">
            “{activeQuote}” <span className="text-cozy-pink">♡</span>
          </p>
        </div>
      )}
    </CozyWindow>
  )
}
