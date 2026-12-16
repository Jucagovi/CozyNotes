import { useMemo, useState } from 'react'
import { format, parseISO } from 'date-fns'
import { es } from 'date-fns/locale'
import {
  ArrowLeft,
  BookHeart,
  CalendarDays,
  Pencil,
  Plus,
  Search,
  Tag,
  Trash2,
  X,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import guineaPigsEmpty from '@/assets/guinea-pigs-empty.jpg'
import { CozyBadge, CozyButton, CozyWindow } from '@/components/ui'
import {
  getMoodMeta,
  JOURNAL_MOODS,
  parseTagsInput,
  useJournal,
} from './useJournal'

export function MyJournalPage() {
  const navigate = useNavigate()
  const { entries, allTags, addEntry, updateEntry, deleteEntry } = useJournal()

  const [editingId, setEditingId] = useState(null)
  const [entryDate, setEntryDate] = useState(() => format(new Date(), 'yyyy-MM-dd'))
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [mood, setMood] = useState('tranquila')
  const [tagsRaw, setTagsRaw] = useState('')

  const [query, setQuery] = useState('')
  const [moodFilter, setMoodFilter] = useState('all')
  const [tagFilter, setTagFilter] = useState('')

  const filteredEntries = useMemo(() => {
    const q = query.trim().toLowerCase()
    return entries.filter((entry) => {
      if (moodFilter !== 'all' && entry.mood !== moodFilter) return false
      if (tagFilter && !(entry.tags || []).includes(tagFilter)) return false
      if (!q) return true
      return (
        (entry.title || '').toLowerCase().includes(q) ||
        (entry.content || '').toLowerCase().includes(q) ||
        (entry.tags || []).some((t) => t.includes(q))
      )
    })
  }, [entries, query, moodFilter, tagFilter])

  const resetForm = () => {
    setEditingId(null)
    setEntryDate(format(new Date(), 'yyyy-MM-dd'))
    setTitle('')
    setContent('')
    setMood('tranquila')
    setTagsRaw('')
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!content.trim()) return
    const tags = parseTagsInput(tagsRaw)
    if (editingId) {
      updateEntry(editingId, { entry_date: entryDate, title, content, mood, tags })
    } else {
      addEntry({ entry_date: entryDate, title, content, mood, tags })
    }
    resetForm()
  }

  const startEditing = (entry) => {
    setEditingId(entry.id)
    setEntryDate(entry.entry_date)
    setTitle(entry.title || '')
    setContent(entry.content || '')
    setMood(entry.mood || 'tranquila')
    setTagsRaw((entry.tags || []).join(', '))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <CozyButton
          size="sm"
          variant="secondary"
          icon={<ArrowLeft className="h-3.5 w-3.5" />}
          onClick={() => navigate('/')}
        >
          Volver al Home
        </CozyButton>

        <CozyBadge tone="cream">
          <BookHeart className="h-3.5 w-3.5" /> {entries.length}{' '}
          {entries.length === 1 ? 'página escrita' : 'páginas escritas'}
        </CozyBadge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Editor tipo libreta */}
        <div className="lg:col-span-6">
          <CozyWindow
            title={editingId ? 'Editando página del diario' : 'Nueva página del diario'}
            headerTone="cream"
            icon={<BookHeart className="h-4 w-4" />}
            headerRight={
              editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="text-[11px] font-bold text-cozy-cocoa underline cursor-pointer mr-1"
                >
                  Nueva entrada
                </button>
              )
            }
          >
            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="inline-flex items-center gap-1.5 rounded-full border border-cozy-border/40 bg-white px-3 py-1 text-xs font-bold text-cozy-cocoa">
                  <CalendarDays className="h-3.5 w-3.5" />
                  <input
                    type="date"
                    value={entryDate}
                    onChange={(e) => e.target.value && setEntryDate(e.target.value)}
                    className="bg-transparent outline-none cursor-pointer"
                  />
                </label>

                <span className="font-hand text-lg text-cozy-cocoa-light">
                  {format(parseISO(entryDate), "EEEE, d 'de' MMMM", { locale: es })}
                </span>
              </div>

              {/* Estado de ánimo */}
              <div>
                <p className="text-[11px] font-extrabold text-cozy-cocoa-light mb-1.5">
                  ¿Cómo te sientes hoy?
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {JOURNAL_MOODS.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setMood(m.id)}
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-bold cursor-pointer transition-all ${
                        mood === m.id
                          ? 'border-cozy-border bg-cozy-pink-soft text-cozy-cocoa scale-105'
                          : 'border-cozy-border/25 bg-white/80 text-cozy-cocoa-light hover:bg-cozy-paper'
                      }`}
                    >
                      <span>{m.emoji}</span>
                      <span>{m.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Título de hoy (opcional)..."
                className="w-full rounded-xl border border-cozy-border/35 bg-white/90 px-3.5 py-2 text-sm font-extrabold text-cozy-cocoa outline-none focus:border-cozy-border"
              />

              {/* Área de papel pautado suave */}
              <textarea
                rows={8}
                required
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Querido diario... Hoy ha sido un día..."
                style={{
                  backgroundImage:
                    'repeating-linear-gradient(transparent, transparent 27px, rgba(99, 76, 62, 0.12) 28px)',
                  lineHeight: '28px',
                }}
                className="w-full rounded-2xl border-2 border-cozy-border/35 bg-cozy-cream px-4 py-2 text-sm font-semibold text-cozy-cocoa outline-none focus:border-cozy-border"
              />

              <label className="flex items-center gap-2 rounded-xl border border-cozy-border/35 bg-white/85 px-3 py-1.5 text-xs">
                <Tag className="h-3.5 w-3.5 text-cozy-cocoa-light shrink-0" />
                <input
                  type="text"
                  value={tagsRaw}
                  onChange={(e) => setTagsRaw(e.target.value)}
                  placeholder="Etiquetas separadas por coma (ej. gratitud, paseo, cobayas)"
                  className="w-full bg-transparent font-semibold text-cozy-cocoa outline-none"
                />
              </label>

              <div className="flex justify-end gap-2 pt-1">
                {editingId && (
                  <CozyButton variant="secondary" size="md" onClick={resetForm}>
                    Cancelar
                  </CozyButton>
                )}
                <CozyButton
                  type="submit"
                  variant="primary"
                  size="md"
                  icon={<Plus className="h-4 w-4" />}
                >
                  {editingId ? 'Guardar cambios' : 'Guardar página'}
                </CozyButton>
              </div>
            </form>
          </CozyWindow>
        </div>

        {/* Historial y buscador */}
        <div className="lg:col-span-6">
          <CozyWindow
            title="Historial de Entradas"
            headerTone="pink"
            icon={<Search className="h-4 w-4" />}
          >
            {/* Buscador + filtros */}
            <div className="space-y-2.5 mb-4">
              <div className="flex items-center gap-2 rounded-xl border-2 border-cozy-border/35 bg-white/90 px-3 py-1.5 focus-within:border-cozy-border">
                <Search className="h-4 w-4 text-cozy-cocoa-light shrink-0" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Buscar por título, contenido o etiqueta..."
                  className="w-full bg-transparent text-sm font-semibold text-cozy-cocoa outline-none"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    aria-label="Limpiar búsqueda"
                    className="text-cozy-cocoa-light hover:text-cozy-cocoa cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setMoodFilter('all')}
                  className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold cursor-pointer ${
                    moodFilter === 'all'
                      ? 'border-cozy-border bg-cozy-sage text-cozy-cocoa'
                      : 'border-cozy-border/25 bg-cozy-cream text-cozy-cocoa-light'
                  }`}
                >
                  Todos los ánimos
                </button>
                {JOURNAL_MOODS.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setMoodFilter(moodFilter === m.id ? 'all' : m.id)}
                    className={`rounded-full border px-2 py-0.5 text-[11px] font-bold cursor-pointer ${
                      moodFilter === m.id
                        ? 'border-cozy-border bg-cozy-pink-soft text-cozy-cocoa'
                        : 'border-cozy-border/25 bg-cozy-cream text-cozy-cocoa-light'
                    }`}
                  >
                    {m.emoji} {m.label}
                  </button>
                ))}
              </div>

              {allTags.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  {allTags.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => setTagFilter(tagFilter === tag ? '' : tag)}
                      className={`rounded-full border px-2 py-0.5 text-[10px] font-bold cursor-pointer ${
                        tagFilter === tag
                          ? 'border-cozy-border bg-cozy-butter text-cozy-cocoa'
                          : 'border-cozy-border/25 bg-white/80 text-cozy-cocoa-light hover:bg-cozy-paper'
                      }`}
                    >
                      #{tag}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Lista de entradas */}
            {filteredEntries.length === 0 ? (
              <div className="flex flex-col items-center text-center py-8">
                <img
                  src={guineaPigsEmpty}
                  alt="Dos cobayas descansando"
                  className="h-28 w-28 rounded-2xl object-cover mix-blend-multiply mb-2"
                />
                <p className="text-sm font-extrabold text-cozy-cocoa">
                  {entries.length === 0
                    ? 'Tu diario está esperando su primera página'
                    : 'No hay entradas que coincidan con tu búsqueda'}
                </p>
                <p className="text-xs font-semibold text-cozy-cocoa-light mt-1">
                  Escribe algo bonito o desahógate en la libreta ♡
                </p>
              </div>
            ) : (
              <div className="space-y-3 max-h-[65dvh] overflow-y-auto pr-1">
                {filteredEntries.map((entry) => {
                  const moodMeta = getMoodMeta(entry.mood)
                  return (
                    <article
                      key={entry.id}
                      className="rounded-2xl border-2 border-cozy-border/30 bg-white/90 p-3.5 space-y-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <CozyBadge tone={moodMeta.tone} className="text-[10px]">
                              {moodMeta.emoji} {moodMeta.label}
                            </CozyBadge>
                            <span className="text-[11px] font-bold text-cozy-cocoa-light">
                              {format(parseISO(entry.entry_date), "d 'de' MMMM yyyy", {
                                locale: es,
                              })}
                            </span>
                          </div>
                          {entry.title && (
                            <h3 className="mt-1 text-sm font-extrabold text-cozy-cocoa">
                              {entry.title}
                            </h3>
                          )}
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => startEditing(entry)}
                            aria-label="Editar entrada"
                            className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-cozy-border/30 bg-cozy-cream text-cozy-cocoa hover:bg-white cursor-pointer"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteEntry(entry.id)}
                            aria-label="Eliminar entrada"
                            className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-cozy-border/30 bg-cozy-cream text-[#8b3232] hover:bg-white cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      <p className="text-sm text-cozy-cocoa whitespace-pre-wrap leading-relaxed">
                        {entry.content}
                      </p>

                      {entry.tags && entry.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1 pt-1">
                          {entry.tags.map((tag) => (
                            <button
                              key={tag}
                              type="button"
                              onClick={() => setTagFilter(tagFilter === tag ? '' : tag)}
                              className="rounded-full bg-cozy-paper px-2 py-0.5 text-[10px] font-bold text-cozy-cocoa-light hover:text-cozy-cocoa cursor-pointer"
                            >
                              #{tag}
                            </button>
                          ))}
                        </div>
                      )}
                    </article>
                  )
                })}
              </div>
            )}
          </CozyWindow>
        </div>
      </div>
    </div>
  )
}
