import { useState } from 'react'
import { format } from 'date-fns'

const LOCAL_KEY = 'cozynotes_memories_v1'

export const MEMORY_TAGS = [
  { id: 'Especial', tone: 'pink' },
  { id: 'Viajes', tone: 'sage' },
  { id: 'Cobayas', tone: 'butter' },
  { id: 'En pareja', tone: 'pink' },
  { id: 'Amigos', tone: 'lavender' },
  { id: 'Pequeños momentos', tone: 'peach' },
]

export function getMemoryTagTone(tagId) {
  return MEMORY_TAGS.find((t) => t.id === tagId)?.tone || 'cream'
}

export function compressImageFile(file, maxSize = 900, quality = 0.78) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('No se pudo leer la imagen.'))
    reader.onload = () => {
      const img = new Image()
      img.onerror = () => reject(new Error('Formato de imagen no válido.'))
      img.onload = () => {
        let { width, height } = img
        if (width > maxSize || height > maxSize) {
          if (width >= height) {
            height = Math.round((height * maxSize) / width)
            width = maxSize
          } else {
            width = Math.round((width * maxSize) / height)
            height = maxSize
          }
        }
        const canvas = document.createElement('canvas')
        canvas.width = width
        canvas.height = height
        const ctx = canvas.getContext('2d')
        ctx.drawImage(img, 0, 0, width, height)
        resolve(canvas.toDataURL('image/jpeg', quality))
      }
      img.src = reader.result
    }
    reader.readAsDataURL(file)
  })
}

function sortMemories(list) {
  return [...list].sort((a, b) => b.memory_date.localeCompare(a.memory_date))
}

function loadMemories() {
  try {
    const raw = window.localStorage.getItem(LOCAL_KEY)
    if (raw) return sortMemories(JSON.parse(raw))
  } catch {
    // ignore
  }
  return []
}

function saveMemories(list) {
  try {
    window.localStorage.setItem(LOCAL_KEY, JSON.stringify(list))
    return true
  } catch {
    return false
  }
}

export function useMemories() {
  const [memories, setMemories] = useState(() => loadMemories())

  const addMemory = ({
    title,
    description = '',
    memory_date = format(new Date(), 'yyyy-MM-dd'),
    tag = 'Especial',
    photo_url = '',
  }) => {
    const cleanTitle = title.trim()
    if (!cleanTitle) return { error: 'Escribe un título para este recuerdo.' }

    const created = {
      id: crypto.randomUUID(),
      title: cleanTitle,
      description: description.trim(),
      memory_date,
      tag,
      photo_url,
      created_at: new Date().toISOString(),
    }

    const next = sortMemories([created, ...loadMemories()])
    const saved = saveMemories(next)
    if (!saved) {
      return {
        error:
          'El almacenamiento local está lleno por el tamaño de las fotos. Cuando conectemos Supabase Storage no tendrás este límite.',
      }
    }
    setMemories(next)
    return { error: null }
  }

  const deleteMemory = (id) => {
    const next = loadMemories().filter((m) => m.id !== id)
    saveMemories(next)
    setMemories(next)
  }

  return {
    memories,
    addMemory,
    deleteMemory,
  }
}
