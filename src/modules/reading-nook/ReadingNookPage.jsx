import { useState } from 'react'
import { ArrowLeft, BookOpen, Pencil, Plus, Star, Trash2 } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import guineaPigsEmpty from '@/assets/guinea-pigs-empty.jpg'
import { CozyBadge, CozyButton, CozyCard, CozyModal, CozyWindow } from '@/components/ui'
import {
  BOOK_STATUSES,
  BOOK_TONES,
  getBookProgress,
  getBookStatusMeta,
  getBookToneBg,
  useBooks,
} from './useBooks'

export function ReadingNookPage() {
  const navigate = useNavigate()
  const { books, counts, totalPagesRead, addBook, updateBook, deleteBook } = useBooks()

  const [statusFilter, setStatusFilter] = useState('all')
  const [modalOpen, setModalOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)

  const [title, setTitle] = useState('')
  const [author, setAuthor] = useState('')
  const [status, setStatus] = useState('reading')
  const [totalPages, setTotalPages] = useState('')
  const [currentPage, setCurrentPage] = useState('')
  const [rating, setRating] = useState(0)
  const [review, setReview] = useState('')
  const [tone, setTone] = useState('peach')

  const filteredBooks = books.filter((b) =>
    statusFilter === 'all' ? true : b.status === statusFilter,
  )

  const resetForm = () => {
    setEditingId(null)
    setTitle('')
    setAuthor('')
    setStatus('reading')
    setTotalPages('')
    setCurrentPage('')
    setRating(0)
    setReview('')
    setTone('peach')
  }

  const openCreate = () => {
    resetForm()
    setModalOpen(true)
  }

  const openEdit = (book) => {
    setEditingId(book.id)
    setTitle(book.title)
    setAuthor(book.author || '')
    setStatus(book.status)
    setTotalPages(book.total_pages ? String(book.total_pages) : '')
    setCurrentPage(book.current_page ? String(book.current_page) : '')
    setRating(book.rating || 0)
    setReview(book.review || '')
    setTone(book.tone || 'peach')
    setModalOpen(true)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!title.trim()) return

    const payload = {
      title,
      author,
      status,
      total_pages: Number(totalPages) || 0,
      current_page: Number(currentPage) || 0,
      rating,
      review,
      tone,
    }

    if (editingId) {
      updateBook(editingId, payload)
    } else {
      addBook(payload)
    }

    setModalOpen(false)
    resetForm()
  }

  return (
    <div className="mx-auto max-w-5xl space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <CozyButton
          size="sm"
          variant="secondary"
          icon={<ArrowLeft className="h-3.5 w-3.5" />}
          onClick={() => navigate('/')}
        >
          Volver al Home
        </CozyButton>

        <CozyButton
          size="sm"
          variant="primary"
          icon={<Plus className="h-4 w-4" />}
          onClick={openCreate}
        >
          Añadir libro
        </CozyButton>
      </div>

      {/* Estadísticas de lectura */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <CozyCard className="p-3 text-center bg-cozy-butter/60">
          <p className="text-[11px] font-extrabold text-cozy-cocoa-light">Leyendo</p>
          <p className="font-pixel text-xl text-cozy-cocoa mt-0.5">{counts.reading}</p>
        </CozyCard>
        <CozyCard className="p-3 text-center bg-cozy-sage-soft/90">
          <p className="text-[11px] font-extrabold text-cozy-cocoa-light">Leídos</p>
          <p className="font-pixel text-xl text-cozy-cocoa mt-0.5">{counts.finished}</p>
        </CozyCard>
        <CozyCard className="p-3 text-center bg-cozy-lavender/60">
          <p className="text-[11px] font-extrabold text-cozy-cocoa-light">Por leer</p>
          <p className="font-pixel text-xl text-cozy-cocoa mt-0.5">{counts.to_read}</p>
        </CozyCard>
        <CozyCard className="p-3 text-center bg-cozy-peach/60">
          <p className="text-[11px] font-extrabold text-cozy-cocoa-light">Páginas leídas</p>
          <p className="font-pixel text-xl text-cozy-cocoa mt-0.5">{totalPagesRead}</p>
        </CozyCard>
      </div>

      {/* Estantería */}
      <CozyWindow
        title="Rincón de Lectura"
        headerTone="peach"
        icon={<BookOpen className="h-4 w-4" />}
        headerRight={
          <div className="flex flex-wrap items-center gap-1 mr-1">
            {[
              { id: 'all', label: 'Todos' },
              { id: 'reading', label: 'Leyendo' },
              { id: 'to_read', label: 'Por leer' },
              { id: 'finished', label: 'Leídos' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold cursor-pointer ${
                  statusFilter === tab.id
                    ? 'bg-cozy-cream border border-cozy-border text-cozy-cocoa'
                    : 'text-cozy-cocoa/75 hover:bg-cozy-cream/50'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        }
      >
        {filteredBooks.length === 0 ? (
          <div className="flex flex-col items-center text-center py-8">
            <img
              src={guineaPigsEmpty}
              alt="Dos cobayas descansando"
              className="h-32 w-32 rounded-2xl object-cover mix-blend-multiply mb-2"
            />
            <p className="text-sm font-extrabold text-cozy-cocoa">
              Tu estantería está esperando su próximo libro
            </p>
            <p className="text-xs font-semibold text-cozy-cocoa-light mt-1 mb-4">
              Añade lo que estés leyendo ahora o tu lista de lecturas pendientes ♡
            </p>
            <CozyButton variant="primary" size="sm" onClick={openCreate}>
              + Añadir primer libro
            </CozyButton>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {filteredBooks.map((book) => {
              const statusMeta = getBookStatusMeta(book.status)
              const pct = getBookProgress(book)

              return (
                <article
                  key={book.id}
                  className="flex gap-3 rounded-2xl border-2 border-cozy-border/35 bg-white/90 p-3.5"
                >
                  {/* Mini portada/lomo cozy */}
                  <div
                    className={`flex h-28 w-20 shrink-0 flex-col items-center justify-between rounded-xl border-2 border-cozy-border p-2 text-center shadow-cozy-sm ${getBookToneBg(book.tone)}`}
                  >
                    <BookOpen className="h-5 w-5 text-cozy-cocoa" />
                    <span className="line-clamp-3 text-[10px] font-extrabold leading-tight text-cozy-cocoa">
                      {book.title}
                    </span>
                    <span className="text-[9px] font-bold text-cozy-cocoa/75">{pct}%</span>
                  </div>

                  {/* Detalle del libro */}
                  <div className="min-w-0 flex-1 flex flex-col justify-between space-y-2">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h3 className="truncate text-sm font-extrabold text-cozy-cocoa">
                            {book.title}
                          </h3>
                          {book.author && (
                            <p className="truncate text-xs font-semibold text-cozy-cocoa-light">
                              {book.author}
                            </p>
                          )}
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => openEdit(book)}
                            aria-label="Editar libro"
                            className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-cozy-border/30 bg-cozy-cream text-cozy-cocoa hover:bg-white cursor-pointer"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteBook(book.id)}
                            aria-label="Eliminar libro"
                            className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-cozy-border/30 bg-cozy-cream text-[#8b3232] hover:bg-white cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                        <CozyBadge tone={statusMeta.tone} className="text-[10px]">
                          {statusMeta.label}
                        </CozyBadge>

                        {/* Estrellas interactivas */}
                        <div className="flex items-center gap-0.5">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              type="button"
                              onClick={() =>
                                updateBook(book.id, { rating: book.rating === star ? 0 : star })
                              }
                              aria-label={`${star} estrellas`}
                              className="cursor-pointer"
                            >
                              <Star
                                className={`h-3.5 w-3.5 ${
                                  star <= (book.rating || 0)
                                    ? 'fill-[#e6b44c] text-cozy-cocoa'
                                    : 'text-cozy-cocoa-light/35'
                                }`}
                              />
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Progreso de páginas */}
                    {book.total_pages > 0 && (
                      <div className="space-y-1">
                        <div className="flex items-center justify-between text-[11px] font-bold text-cozy-cocoa-light">
                          <span>
                            Pág. {book.current_page} / {book.total_pages}
                          </span>
                          {book.status !== 'finished' && (
                            <button
                              type="button"
                              onClick={() =>
                                updateBook(book.id, {
                                  status: 'reading',
                                  current_page: Math.min(
                                    book.total_pages,
                                    Number(book.current_page || 0) + 10,
                                  ),
                                })
                              }
                              className="rounded-full border border-cozy-border/40 bg-cozy-sage-soft px-2 py-0.5 text-[10px] font-extrabold text-cozy-cocoa hover:bg-cozy-sage cursor-pointer"
                            >
                              +10 págs
                            </button>
                          )}
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full border border-cozy-border/25 bg-cozy-paper">
                          <div
                            className="h-full rounded-full bg-cozy-sage-dark transition-all duration-300"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    )}

                    {book.review && (
                      <p className="text-xs italic text-cozy-cocoa-light line-clamp-2 border-t border-cozy-border/15 pt-1.5">
                        “{book.review}”
                      </p>
                    )}
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </CozyWindow>

      {/* Modal añadir / editar libro */}
      <CozyModal
        open={modalOpen}
        onClose={() => {
          setModalOpen(false)
          resetForm()
        }}
        title={editingId ? 'Editar libro' : 'Añadir libro a la estantería'}
        headerTone="peach"
        icon={<BookOpen className="h-4 w-4" />}
      >
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Título del libro *"
              className="rounded-xl border border-cozy-border/40 bg-white px-3 py-2 text-sm font-bold text-cozy-cocoa outline-none focus:border-cozy-border"
            />
            <input
              type="text"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              placeholder="Autor / Autora"
              className="rounded-xl border border-cozy-border/40 bg-white px-3 py-2 text-sm font-semibold text-cozy-cocoa outline-none focus:border-cozy-border"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="rounded-xl border border-cozy-border/40 bg-white px-3 py-2 text-sm font-bold text-cozy-cocoa outline-none cursor-pointer"
            >
              {BOOK_STATUSES.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
            <input
              type="number"
              min="0"
              value={currentPage}
              onChange={(e) => setCurrentPage(e.target.value)}
              placeholder="Pág. actual"
              className="rounded-xl border border-cozy-border/40 bg-white px-3 py-2 text-sm font-bold text-cozy-cocoa outline-none"
            />
            <input
              type="number"
              min="0"
              value={totalPages}
              onChange={(e) => setTotalPages(e.target.value)}
              placeholder="Total páginas"
              className="rounded-xl border border-cozy-border/40 bg-white px-3 py-2 text-sm font-bold text-cozy-cocoa outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-bold text-cozy-cocoa-light">Portada:</span>
              {BOOK_TONES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTone(t.id)}
                  aria-label={t.id}
                  className={`h-6 w-6 rounded-full border-2 cursor-pointer transition-transform ${t.bg} ${
                    tone === t.id ? 'scale-110 border-cozy-border' : 'border-cozy-border/30'
                  }`}
                />
              ))}
            </div>

            <div className="flex items-center gap-1">
              <span className="text-xs font-bold text-cozy-cocoa-light mr-1">Nota:</span>
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(rating === star ? 0 : star)}
                  className="cursor-pointer"
                >
                  <Star
                    className={`h-4 w-4 ${
                      star <= rating
                        ? 'fill-[#e6b44c] text-cozy-cocoa'
                        : 'text-cozy-cocoa-light/35'
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          <textarea
            rows={3}
            value={review}
            onChange={(e) => setReview(e.target.value)}
            placeholder="Reseña personal o citas favoritas (opcional)..."
            className="w-full resize-none rounded-xl border border-cozy-border/40 bg-white px-3 py-2 text-sm text-cozy-cocoa outline-none focus:border-cozy-border"
          />

          <div className="flex justify-end gap-2 pt-1">
            <CozyButton
              variant="secondary"
              size="sm"
              onClick={() => {
                setModalOpen(false)
                resetForm()
              }}
            >
              Cancelar
            </CozyButton>
            <CozyButton type="submit" variant="primary" size="sm">
              {editingId ? 'Guardar cambios' : 'Añadir libro'}
            </CozyButton>
          </div>
        </form>
      </CozyModal>
    </div>
  )
}
