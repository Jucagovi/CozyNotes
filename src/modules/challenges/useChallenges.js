import { useState } from 'react'
import { format } from 'date-fns'

const LOCAL_KEY = 'cozynotes_challenges_v1'

export const CHALLENGE_DURATIONS = [7, 14, 21, 30]

export const CHALLENGE_TONES = [
  { id: 'lavender', bg: 'bg-cozy-lavender', soft: 'bg-cozy-lavender/50' },
  { id: 'sage', bg: 'bg-cozy-sage', soft: 'bg-cozy-sage-soft' },
  { id: 'pink', bg: 'bg-cozy-pink', soft: 'bg-cozy-pink-soft' },
  { id: 'butter', bg: 'bg-cozy-butter', soft: 'bg-cozy-butter/55' },
  { id: 'peach', bg: 'bg-cozy-peach', soft: 'bg-cozy-peach/55' },
]

export function getChallengeTone(toneId) {
  return CHALLENGE_TONES.find((t) => t.id === toneId) || CHALLENGE_TONES[0]
}

function loadChallenges() {
  try {
    const raw = window.localStorage.getItem(LOCAL_KEY)
    if (raw) return JSON.parse(raw)
  } catch {
    // ignore
  }
  return []
}

function saveChallenges(list) {
  try {
    window.localStorage.setItem(LOCAL_KEY, JSON.stringify(list))
  } catch {
    // ignore
  }
}

export function useChallenges() {
  const [challenges, setChallenges] = useState(() => loadChallenges())

  const addChallenge = ({ title, reward = '', duration_days = 30, tone = 'lavender' }) => {
    const clean = title.trim()
    if (!clean) return { error: 'Escribe un título para el reto.' }

    const days = Math.max(1, Math.min(365, Math.round(Number(duration_days) || 30)))
    const created = {
      id: crypto.randomUUID(),
      title: clean,
      reward: reward.trim(),
      duration_days: days,
      tone,
      start_date: format(new Date(), 'yyyy-MM-dd'),
      completed_days: [],
      created_at: new Date().toISOString(),
    }

    const next = [created, ...loadChallenges()]
    saveChallenges(next)
    setChallenges(next)
    return { error: null }
  }

  const toggleDay = (challengeId, dayNumber) => {
    const next = loadChallenges().map((c) => {
      if (c.id !== challengeId) return c
      const current = c.completed_days || []
      const exists = current.includes(dayNumber)
      const updated = exists
        ? current.filter((d) => d !== dayNumber)
        : [...current, dayNumber].sort((a, b) => a - b)
      return { ...c, completed_days: updated }
    })
    saveChallenges(next)
    setChallenges(next)
  }

  const deleteChallenge = (id) => {
    const next = loadChallenges().filter((c) => c.id !== id)
    saveChallenges(next)
    setChallenges(next)
  }

  return {
    challenges,
    addChallenge,
    toggleDay,
    deleteChallenge,
  }
}
