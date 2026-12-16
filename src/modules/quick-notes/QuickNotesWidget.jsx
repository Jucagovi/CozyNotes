import { useState } from 'react'
import { Pencil, Pin, Plus, StickyNote, Trash2 } from 'lucide-react'
import { CozyBadge, CozyButton, CozyModal, CozyWindow } from '@/components/ui'
import { useQuickNotes } from './useQuickNotes'

const NOTE_TONES = [
  { id: 'peach', label: 'Melocotón', cardClass: 'bg-cozy-peach/40 border-cozy-border/35' },
  { id: 'butter', label: 'Mantequilla', cardClass: 'bg-cozy-butter/45 border-cozy-border/35' },
  { id: 'pink', label: 'Rosa', cardClass: 'bg-cozy-pink-soft border-cozy-pink' },
  { id: 'sage', label: 'Salvia', cardClass: 'bg-cozy-sage-soft border-cozy-sage-dark/60' },
  { id: 'lavender', label: 'Lavanda', cardClass: 'bg-cozy-lavender/45 border-cozy-border/35' },
]

function getNoteCardClass(tone) {
  return NOTE_TONES.find((t) => t.id === tone)?.cardClass || NOTE_TONES[0].cardClass
}

export function QuickNotesWidget() {
  const { notes, loading, error, addNote, updateNote, togglePin, deleteNote } = useQuickNotes()
  const [modalOpen, setModalOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [tone, setTone] = useState('peach')
  const [pinned, setPinned] = useState(false)
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState(null)

  const featuredNote = notes[0] || null

  const resetForm = () => {
    setEditingId(null)
    setTitle('')
    setContent('')
    setTone('peach')
    setPinned(false)
    setFormError(null)
  }

  const openForCreate = () => {
    resetForm()
    setModalOpen(true)
  }

  const startEditing = (note) => {
    setEditingId(note.id)
    setTitle(note.title || '')
    setContent(note.content || '')
    setTone(note.tone || 'peach')
    setPinned(Boolean(note.pinned))
    setFormError(null)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setFormError(null)
    setSaving(true)

    const result = editingId
      ? await updateNote(editingId, { title, content, tone, pinned })
      : await addNote({ title, content, tone, pinned })

    setSaving(false)
    if (result.error) {
      setFormError(result.error)
    } else {
      resetForm()
    }
  }

  return (
    <>
      <CozyWindow
        title="Notas Rápidas"
        headerTone="peach"
        icon={<StickyNote className="h-4 w-4" />}
        showWindowControls={false}
        headerRight={
          <button
            type="button"
            onClick={openForCreate}
            title="Añadir nota rápida"
            aria-label="Añadir nota rápida"
            className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-cozy-border/50 bg-cozy-cream text-cozy-cocoa hover:bg-white cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        }
        footer={
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="text-xs font-extrabold text-cozy-cocoa underline decoration-dotted hover:text-cozy-cocoa-light cursor-pointer"
          >
            Todas las notas ({notes.length})
          </button>
        }
      >
        {loading ? (
          <p className="text-xs font-semibold text-cozy-cocoa-light py-3">Cargando notas...</p>
        ) : error ? (
          <p className="text-xs font-semibold text-[#8b3232] py-2">
            No se pudieron cargar las notas ({error}).
          </p>
        ) : featuredNote ? (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1 text-[11px] font-bold text-cozy-cocoa-light">
                {featuredNote.pinned && <Pin className="h-3 w-3 fill-cozy-pink text-cozy-cocoa" />}
                <span>{featuredNote.pinned ? 'Fijada' : 'Reciente'}</span>
              </div>
              {featuredNote.title && (
                <span className="truncate text-[11px] font-extrabold text-cozy-cocoa">
                  {featuredNote.title}
                </span>
              )}
            </div>
            <p className="font-hand text-xl text-cozy-cocoa leading-snug line-clamp-3 whitespace-pre-wrap">
              {featuredNote.content}
            </p>
          </div>
        ) : (
          <div className="py-2 text-center space-y-2">
            <p className="text-xs font-semibold text-cozy-cocoa-light">
              Aún no tienes notas rápidas.
            </p>
            <CozyButton size="sm" variant="secondary" onClick={openForCreate}>
              + Crear primera nota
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
        title="Notas Rápidas"
        headerTone="peach"
        icon={<StickyNote className="h-4 w-4" />}
      >
        <div className="space-y-4 max-h-[72dvh] overflow-y-auto pr-1">
          {/* Formulario crear / editar */}
          <form
            onSubmit={handleSubmit}
            className="rounded-2xl border-2 border-cozy-border/40 bg-white/85 p-3 space-y-2.5"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-cozy-cocoa">
                {editingId ? 'Editar nota' : 'Nueva nota rápida'}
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

            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Título (opcional)"
              className="w-full rounded-xl border border-cozy-border/40 bg-cozy-cream/60 px-3 py-1.5 text-sm font-bold text-cozy-cocoa outline-none focus:border-cozy-border"
            />

            <textarea
              rows={3}
              required
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Escribe tu nota aquí..."
              className="w-full resize-none rounded-xl border border-cozy-border/40 bg-cozy-cream/60 px-3 py-2 text-sm text-cozy-cocoa outline-none focus:border-cozy-border"
            />

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="flex items-center gap-1.5">
                {NOTE_TONES.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTone(item.id)}
                    title={item.label}
                    aria-label={item.label}
                    className={`h-6 w-6 rounded-full border-2 cursor-pointer transition-transform ${item.cardClass} ${
                      tone === item.id ? 'scale-110 border-cozy-border' : 'border-cozy-border/30'
                    }`}
                  />
                ))}
              </div>

              <label className="inline-flex items-center gap-1.5 text-xs font-bold text-cozy-cocoa cursor-pointer">
                <input
                  type="checkbox"
                  checked={pinned}
                  onChange={(e) => setPinned(e.target.checked)}
                  className="accent-cozy-cocoa"
                />
                Fijar arriba
              </label>
            </div>

            {formError && <p className="text-xs font-bold text-[#8b3232]">{formError}</p>}

            <CozyButton type="submit" variant="primary" size="sm" className="w-full" disabled={saving}>
              {saving ? 'Guardando...' : editingId ? 'Guardar cambios' : '+ Guardar nota'}
            </CozyButton>
          </form>

          {/* Listado de notas */}
          <div className="space-y-2.5">
            {notes.length === 0 ? (
              <p className="text-center text-xs font-semibold text-cozy-cocoa-light py-4">
                No hay notas guardadas todavía.
              </p>
            ) : (
              notes.map((note) => (
                <article
                  key={note.id}
                  className={`rounded-2xl border p-3 transition-all ${getNoteCardClass(note.tone)}`}
                >
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <div className="flex items-center gap-1.5 min-w-0">
                      {note.pinned && <CozyBadge tone="pink">Fijada</CozyBadge>}
                      {note.title && (
                        <h3 className="truncate text-sm font-extrabold text-cozy-cocoa">
                          {note.title}
                        </h3>
                      )}
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => void togglePin(note)}
                        title={note.pinned ? 'Desfijar' : 'Fijar arriba'}
                        aria-label={note.pinned ? 'Desfijar' : 'Fijar arriba'}
                        className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-cozy-border/30 bg-white/80 text-cozy-cocoa hover:bg-white cursor-pointer"
                      >
                        <Pin className={`h-3.5 w-3.5 ${note.pinned ? 'fill-cozy-pink' : ''}`} />
                      </button>
                      <button
                        type="button"
                        onClick={() => startEditing(note)}
                        title="Editar"
                        aria-label="Editar"
                        className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-cozy-border/30 bg-white/80 text-cozy-cocoa hover:bg-white cursor-pointer"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void deleteNote(note.id)}
                        title="Eliminar"
                        aria-label="Eliminar"
                        className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-cozy-border/30 bg-white/80 text-[#8b3232] hover:bg-white cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                  <p className="text-sm text-cozy-cocoa whitespace-pre-wrap leading-relaxed">
                    {note.content}
                  </p>
                </article>
              ))
            )}
          </div>
        </div>
      </CozyModal>
    </>
  )
}
