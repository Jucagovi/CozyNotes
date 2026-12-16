import { useState } from 'react'

const LOCAL_KEY = 'cozynotes_wishlist_v1'

export const WISHLIST_CATEGORIES = [
  { id: 'Caprichos', tone: 'pink' },
  { id: 'Hogar', tone: 'peach' },
  { id: 'Libros', tone: 'butter' },
  { id: 'Moda', tone: 'lavender' },
  { id: 'Tecnología', tone: 'cream' },
  { id: 'Cobayas', tone: 'sage' },
  { id: 'Viajes', tone: 'sage' },
]

export const WISHLIST_PRIORITIES = [
  { id: 'alta', label: 'Alta', tone: 'pink' },
  { id: 'media', label: 'Media', tone: 'butter' },
  { id: 'baja', label: 'Baja', tone: 'sage' },
]

export function getWishlistCategoryTone(catId) {
  return WISHLIST_CATEGORIES.find((c) => c.id === catId)?.tone || 'pink'
}

export function getWishlistPriorityMeta(priorityId) {
  return WISHLIST_PRIORITIES.find((p) => p.id === priorityId) || WISHLIST_PRIORITIES[1]
}

export function normalizeUrl(raw) {
  const clean = (raw || '').trim()
  if (!clean) return ''
  if (/^https?:\/\//i.test(clean)) return clean
  return `https://${clean}`
}

function loadItems() {
  try {
    const raw = window.localStorage.getItem(LOCAL_KEY)
    if (raw) return JSON.parse(raw)
  } catch {
    // ignore
  }
  return []
}

function saveItems(list) {
  try {
    window.localStorage.setItem(LOCAL_KEY, JSON.stringify(list))
  } catch {
    // ignore
  }
}

export function useWishlist() {
  const [items, setItems] = useState(() => loadItems())

  const addItem = ({
    name,
    url = '',
    price = '',
    category = 'Caprichos',
    priority = 'media',
    notes = '',
  }) => {
    const cleanName = name.trim()
    if (!cleanName) return { error: 'Escribe el nombre del artículo.' }

    const parsedPrice = price === '' || price === null ? null : Math.max(0, Number(price) || 0)
    const now = new Date().toISOString()

    const created = {
      id: crypto.randomUUID(),
      name: cleanName,
      url: normalizeUrl(url),
      price: parsedPrice,
      category,
      priority,
      purchased: false,
      notes: notes.trim(),
      created_at: now,
      updated_at: now,
    }

    const next = [created, ...loadItems()]
    saveItems(next)
    setItems(next)
    return { error: null }
  }

  const togglePurchased = (id) => {
    const next = loadItems().map((item) =>
      item.id === id
        ? { ...item, purchased: !item.purchased, updated_at: new Date().toISOString() }
        : item,
    )
    saveItems(next)
    setItems(next)
  }

  const deleteItem = (id) => {
    const next = loadItems().filter((item) => item.id !== id)
    saveItems(next)
    setItems(next)
  }

  const pendingTotalEuro = items
    .filter((i) => !i.purchased && i.price != null)
    .reduce((sum, i) => sum + Number(i.price || 0), 0)

  const purchasedCount = items.filter((i) => i.purchased).length

  return {
    items,
    pendingTotalEuro,
    purchasedCount,
    addItem,
    togglePurchased,
    deleteItem,
  }
}
