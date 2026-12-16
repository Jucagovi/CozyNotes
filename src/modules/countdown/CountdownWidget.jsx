import { useState } from 'react'
import { differenceInCalendarDays, format, parseISO } from 'date-fns'
import { es } from 'date-fns/locale'
import {
  Cake,
  ChevronLeft,
  ChevronRight,
  Gift,
  Heart,
  Pencil,
  Plane,
  Plus,
  Sparkles,
  Star,
  Trash2,
} from 'lucide-react'
import { CozyButton, CozyModal, CozyWindow } from '@/components/ui'
import { useCountdowns } from './useCountdowns'

const ICON_OPTIONS = [
  { id: 'gift', label: 'Regalo', Icon: Gift },
  { id: 'plane', label: 'Viaje', Icon: Plane },
  { id: 'heart', label: 'Amor', Icon: Heart },
  { id: 'cake', label: 'Cumpleaños', Icon: Cake },
  { id: 'sparkles', label: 'Especial', Icon: Sparkles },
  { id: 'star', label: 'Meta', Icon: Star },
]

const TONE_OPTIONS = [
  { id: 'lavender', bg: 'bg-cozy-lavender/70' },
  { id: 'pink', bg: 'bg-cozy-pink-soft' },
  { id: 'sage', bg: 'bg-cozy-sage-soft' },
  { id: 'butter', bg: 'bg-cozy-butter/70' },
  { id: 'peach', bg: 'bg-cozy-peach/70' },
]

function getIconComponent(iconId) {
  return ICON_OPTIONS.find((item) => item.id === iconId)?.Icon || Gift
}

function getToneBg(toneId) {
  return TONE_OPTIONS.find((item) => item.id === toneId)?.bg || TONE_OPTIONS[0].bg
}

function getDaysSummary(targetDateStr) {
  const target = parseISO(targetDateStr)
  const diff = differenceInCalendarDays(target, new Date())
  if (diff === 0) return { number: '¡HOY!', label: 'Llegó el gran día ♡' }
  if (diff === 1) return { number: '1', label: 'día restante' }
  if (diff > 1) return { number: String(diff), label: 'días restantes' }
  return { number: String(Math.abs(diff)), label: 'días desde el evento' }
}

export function CountdownWidget() {
  const { countdowns, loading, error, addCountdown, updateCountdown, deleteCountdown } =
    useCountdowns()
  const [activeIndex, setActiveIndex] = useState(0)
  const [modalOpen, setModalOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [title, setTitle] = useState('')
  const [targetDate, setTargetDate] = useState(() => format(new Date(), 'yyyy-MM-dd'))
  const [icon, setIcon] = useState('gift')
  const [tone, setTone] = useState('lavender')
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState(null)

  const safeIndex = countdowns.length > 0 ? Math.min(activeIndex, countdowns.length - 1) : 0
  const current = countdowns[safeIndex] || null

  const resetForm = () => {
    setEditingId(null)
    setTitle('')
    setTargetDate(format(new Date(), 'yyyy-MM-dd'))
    setIcon('gift')
    setTone('lavender')
    setFormError(null)
  }

  const openModal = () => {
    resetForm()
    setModalOpen(true)
  }

  const startEditing = (item) => {
    setEditingId(item.id)
    setTitle(item.title)
    setTargetDate(item.target_date)
    setIcon(item.icon || 'gift')
    setTone(item.tone || 'lavender')
    setFormError(null)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setFormError(null)
    setSaving(true)

    const result = editingId
      ? await updateCountdown(editingId, { title, target_date: targetDate, icon, tone })
      : await addCountdown({ title, target_date: targetDate, icon, tone })

    setSaving(false)
    if (result.error) {
      setFormError(result.error)
    } else {
      resetForm()
    }
  }

  const CurrentIcon = current ? getIconComponent(current.icon) : Gift
  const summary = current ? getDaysSummary(current.target_date) : null

  return (
    <>
      <CozyWindow
        title="Cuenta Atrás"
        headerTone={current?.tone || 'lavender'}
        icon={<Gift className="h-4 w-4" />}
        showWindowControls={false}
        headerRight={
          <div className="flex items-center gap-1">
            {countdowns.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    setActiveIndex((i) => (i - 1 + countdowns.length) % countdowns.length)
                  }
                  aria-label="Evento anterior"
                  className="inline-flex h-5 w-5 items-center justify-center rounded border border-cozy-border/50 bg-cozy-cream text-cozy-cocoa hover:bg-white cursor-pointer"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveIndex((i) => (i + 1) % countdowns.length)}
                  aria-label="Evento siguiente"
                  className="inline-flex h-5 w-5 items-center justify-center rounded border border-cozy-border/50 bg-cozy-cream text-cozy-cocoa hover:bg-white cursor-pointer"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </>
            )}
            <button
              type="button"
              onClick={openModal}
              title="Gestionar cuentas atrás"
              aria-label="Gestionar cuentas atrás"
              className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-cozy-border/50 bg-cozy-cream text-cozy-cocoa hover:bg-white cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
        }
      >
        {loading ? (
          <p className="text-xs font-semibold text-cozy-cocoa-light py-2">Cargando eventos...</p>
        ) : error ? (
          <p className="text-xs font-semibold text-[#8b3232] py-2">
            Error al cargar ({error}).
          </p>
        ) : current && summary ? (
          <div
            onClick={() => setModalOpen(true)}
            className="flex items-center gap-3 cursor-pointer group"
          >
            <div
              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-cozy-border/35 text-cozy-cocoa transition-transform group-hover:scale-105 ${getToneBg(current.tone)}`}
            >
              <CurrentIcon className="h-6 w-6" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-extrabold text-cozy-cocoa">{current.title}</p>
              <p className="font-pixel text-2xl text-cozy-cocoa leading-tight">{summary.number}</p>
              <p className="text-[11px] font-semibold text-cozy-cocoa-light">
                {summary.label} · {format(parseISO(current.target_date), "d 'de' MMM", { locale: es })}
              </p>
            </div>
          </div>
        ) : (
          <div className="py-2 text-center space-y-2">
            <p className="text-xs font-semibold text-cozy-cocoa-light">
              Añade una fecha especial para empezar la cuenta atrás.
            </p>
            <CozyButton size="sm" variant="secondary" onClick={openModal}>
              + Añadir evento
            </CozyButton>
          </div>
        )}
      </CozyWindow>

      <CozyModal
        open={modalOpen}
        onClose={() => {
          setModalOpen(false)
          resetForm()
        }}
        title="Cuentas Atrás"
        headerTone="lavender"
        icon={<Gift className="h-4 w-4" />}
      >
        <div className="space-y-4 max-h-[72dvh] overflow-y-auto pr-1">
          <form
            onSubmit={handleSubmit}
            className="rounded-2xl border-2 border-cozy-border/40 bg-white/85 p-3 space-y-3"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-cozy-cocoa">
                {editingId ? 'Editar cuenta atrás' : 'Nuevo evento'}
              </span>
              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="text-[11px] font-bold text-cozy-cocoa-light underline cursor-pointer"
                >
                  Cancelar edición
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ej. Vacaciones, Cumpleaños..."
                className="w-full rounded-xl border border-cozy-border/40 bg-cozy-cream/60 px-3 py-1.5 text-sm font-bold text-cozy-cocoa outline-none focus:border-cozy-border"
              />
              <input
                type="date"
                required
                value={targetDate}
                onChange={(e) => setTargetDate(e.target.value)}
                className="w-full rounded-xl border border-cozy-border/40 bg-cozy-cream/60 px-3 py-1.5 text-sm font-bold text-cozy-cocoa outline-none focus:border-cozy-border"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                {ICON_OPTIONS.map(({ id, label, Icon }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setIcon(id)}
                    title={label}
                    aria-label={label}
                    className={`inline-flex h-8 w-8 items-center justify-center rounded-xl border-2 cursor-pointer transition-all ${
                      icon === id
                        ? 'border-cozy-border bg-cozy-sage text-cozy-cocoa'
                        : 'border-cozy-border/25 bg-cozy-cream text-cozy-cocoa-light hover:border-cozy-border/60'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1.5">
                {TONE_OPTIONS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTone(item.id)}
                    aria-label={item.id}
                    className={`h-6 w-6 rounded-full border-2 cursor-pointer transition-transform ${item.bg} ${
                      tone === item.id ? 'scale-110 border-cozy-border' : 'border-cozy-border/30'
                    }`}
                  />
                ))}
              </div>
            </div>

            {formError && <p className="text-xs font-bold text-[#8b3232]">{formError}</p>}

            <CozyButton type="submit" variant="primary" size="sm" className="w-full" disabled={saving}>
              {saving ? 'Guardando...' : editingId ? 'Guardar cambios' : '+ Añadir cuenta atrás'}
            </CozyButton>
          </form>

          <div className="space-y-2">
            {countdowns.length === 0 ? (
              <p className="text-center text-xs font-semibold text-cozy-cocoa-light py-4">
                No tienes eventos configurados todavía.
              </p>
            ) : (
              countdowns.map((item) => {
                const ItemIcon = getIconComponent(item.icon)
                const itemSummary = getDaysSummary(item.target_date)
                return (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-cozy-border/35 bg-white/85 p-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-cozy-border/30 text-cozy-cocoa ${getToneBg(item.tone)}`}
                      >
                        <ItemIcon className="h-5 w-5" />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-extrabold text-cozy-cocoa">
                          {item.title}
                        </p>
                        <p className="text-xs font-semibold text-cozy-cocoa-light">
                          {itemSummary.number} {itemSummary.label} ·{' '}
                          {format(parseISO(item.target_date), "d 'de' MMMM yyyy", { locale: es })}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => startEditing(item)}
                        title="Editar"
                        aria-label="Editar"
                        className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-cozy-border/30 bg-cozy-cream text-cozy-cocoa hover:bg-white cursor-pointer"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void deleteCountdown(item.id)}
                        title="Eliminar"
                        aria-label="Eliminar"
                        className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-cozy-border/30 bg-cozy-cream text-[#8b3232] hover:bg-white cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </div>
      </CozyModal>
    </>
  )
}
