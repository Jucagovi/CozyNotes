import { useState } from 'react'
import { format } from 'date-fns'

const LOCAL_KEY = 'cozynotes_books_v1'

export const BOOK_STATUSES = [
  { id: 'reading', label: 'Leyendo', tone: 'butter' },
  { id: 'to_read', label: 'Por leer', tone: 'lavender' },
  { id: 'finished', label: 'Leído', tone: 'sage' },
]

export const BOOK_TONES = [
  { id: 'peach', bg: 'bg-cozy-peach' },
  { id: 'sage', bg: 'bg-cozy-sage' },
  { id: 'pink', bg: 'bg-cozy-pink' },
  { id: 'butter', bg: 'bg-cozy-butter' },
  { id: 'lavender', bg: 'bg-cozy-lavender' },
]

export function getBookStatusMeta(statusId) {
  return BOOK_STATUSES.find((s) => s.id === statusId) || BOOK_STATUSES[1]
}

export function getBookToneBg(toneId) {
  return BOOK_TONES.find((t) => t.id === toneId)?.bg || BOOK_TONES[0].bg
}

export function getBookProgress(book) {
  if (book.status === 'finished') return 100
  const total = Number(book.total_pages || 0)
  const current = Number(book.current_page || 0)
  if (total <= 0) return 0
  return Math.min(100, Math.round((current / total) * 100))
}

function loadBooks() {
  try {
    const raw = window.localStorage.getItem(LOCAL_KEY)
    if (raw) return JSON.parse(raw)
  } catch {
    // ignore
  }
  return []
}

function saveBooks(list) {
  try {
    window.localStorage.setItem(LOCAL_KEY, JSON.stringify(list))
  } catch {
    // ignore
  }
}

export function useBooks() {
  const [books, setBooks] = useState(() => loadBooks())

  const addBook = ({
    title,
    author = '',
    status = 'to_read',
    total_pages = 0,
    current_page = 0,
    rating = 0,
    review = '',
    tone = 'peach',
  }) => {
    const cleanTitle = title.trim()
    if (!cleanTitle) return { error: 'Escribe el título del libro.' }

    const total = Math.max(0, Number(total_pages) || 0)
    const current =
      status === 'finished' && total > 0
        ? total
        : Math.max(0, Math.min(total || 99999, Number(current_page) || 0))
    const now = new Date().toISOString()

    const created = {
      id: crypto.randomUUID(),
      title: cleanTitle,
      author: author.trim(),
      status,
      total_pages: total,
      current_page: current,
      rating: Math.max(0, Math.min(5, Number(rating) || 0)),
      review: review.trim(),
      tone,
      finished_at: status === 'finished' ? format(new Date(), 'yyyy-MM-dd') : null,
      created_at: now,
      updated_at: now,
    }

    const next = [created, ...loadBooks()]
    saveBooks(next)
    setBooks(next)
    return { error: null }
  }

  const updateBook = (id, patch) => {
    const now = new Date().toISOString()
    const next = loadBooks().map((book) => {
      if (book.id !== id) return book
      const merged = {
        ...book,
        ...patch,
        ...(patch.title !== undefined ? { title: patch.title.trim() } : {}),
        ...(patch.author !== undefined ? { author: patch.author.trim() } : {}),
        ...(patch.review !== undefined ? { review: patch.review.trim() } : {}),
        updated_at: now,
      }
      if (merged.total_pages > 0 && merged.current_page >= merged.total_pages) {
        merged.current_page = merged.total_pages
        merged.status = 'finished'
        merged.finished_at = merged.finished_at || format(new Date(), 'yyyy-MM-dd')
      } else if (patch.status === 'finished' && !merged.finished_at) {
        merged.finished_at = format(new Date(), 'yyyy-MM-dd')
        if (merged.total_pages > 0) merged.current_page = merged.total_pages
      }
      return merged
    })
    saveBooks(next)
    setBooks(next)
  }

  const deleteBook = (id) => {
    const next = loadBooks().filter((b) => b.id !== id)
    saveBooks(next)
    setBooks(next)
  }

  const counts = {
    reading: books.filter((b) => b.status === 'reading').length,
    to_read: books.filter((b) => b.status === 'to_read').length,
    finished: books.filter((b) => b.status === 'finished').length,
  }

  const totalPagesRead = books.reduce((sum, b) => sum + Number(b.current_page || 0), 0)

  return {
    books,
    counts,
    totalPagesRead,
    addBook,
    updateBook,
    deleteBook,
  }
}
