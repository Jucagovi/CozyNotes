import {
  BookOpen,
  Coffee,
  Droplets,
  Dumbbell,
  Footprints,
  Heart,
  Moon,
  Sparkles,
} from 'lucide-react'

export const HABIT_ICONS = [
  { id: 'droplets', label: 'Agua', Icon: Droplets },
  { id: 'book', label: 'Leer', Icon: BookOpen },
  { id: 'footprints', label: 'Caminar', Icon: Footprints },
  { id: 'moon', label: 'Dormir', Icon: Moon },
  { id: 'heart', label: 'Autocuidado', Icon: Heart },
  { id: 'sparkles', label: 'Skincare / Rutina', Icon: Sparkles },
  { id: 'dumbbell', label: 'Ejercicio', Icon: Dumbbell },
  { id: 'coffee', label: 'Té / Pausa', Icon: Coffee },
]

export const HABIT_TONES = [
  { id: 'sage', bg: 'bg-cozy-sage', soft: 'bg-cozy-sage-soft' },
  { id: 'pink', bg: 'bg-cozy-pink', soft: 'bg-cozy-pink-soft' },
  { id: 'butter', bg: 'bg-cozy-butter', soft: 'bg-cozy-butter/60' },
  { id: 'lavender', bg: 'bg-cozy-lavender', soft: 'bg-cozy-lavender/60' },
  { id: 'peach', bg: 'bg-cozy-peach', soft: 'bg-cozy-peach/60' },
]

export function getHabitIcon(iconId) {
  return HABIT_ICONS.find((item) => item.id === iconId)?.Icon || Droplets
}

export function getHabitTone(toneId) {
  return HABIT_TONES.find((item) => item.id === toneId) || HABIT_TONES[0]
}
