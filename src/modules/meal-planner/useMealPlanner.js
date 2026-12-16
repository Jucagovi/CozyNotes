import { useState } from 'react'

const MEALS_KEY = 'cozynotes_meal_plans_v1'
const SHOPPING_KEY = 'cozynotes_shopping_list_v1'

export const MEAL_SLOTS = [
  { id: 'breakfast', label: 'Desayuno', emoji: '🥐' },
  { id: 'lunch', label: 'Comida', emoji: '🥗' },
  { id: 'dinner', label: 'Cena', emoji: '🍲' },
  { id: 'snack', label: 'Snacks', emoji: '🍓' },
]

export const SHOPPING_CATEGORIES = [
  { id: 'Fruta y verdura', tone: 'sage' },
  { id: 'Nevera', tone: 'lavender' },
  { id: 'Despensa', tone: 'butter' },
  { id: 'Hogar', tone: 'peach' },
  { id: 'Cobayas', tone: 'pink' },
]

export function getShoppingTone(catId) {
  return SHOPPING_CATEGORIES.find((c) => c.id === catId)?.tone || 'cream'
}

function loadJson(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key)
    if (raw) return JSON.parse(raw)
  } catch {
    // ignore
  }
  return fallback
}

function saveJson(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // ignore
  }
}

export function useMealPlanner() {
  const [meals, setMeals] = useState(() => loadJson(MEALS_KEY, {}))
  const [shoppingList, setShoppingList] = useState(() => loadJson(SHOPPING_KEY, []))

  const getMeal = (dateIso, slotId) => meals[dateIso]?.[slotId] || ''

  const setMeal = (dateIso, slotId, text) => {
    setMeals((prev) => {
      const next = {
        ...prev,
        [dateIso]: {
          ...(prev[dateIso] || {}),
          [slotId]: text,
        },
      }
      saveJson(MEALS_KEY, next)
      return next
    })
  }

  const addShoppingItem = ({ name, category = 'Despensa' }) => {
    const clean = name.trim()
    if (!clean) return
    const created = {
      id: crypto.randomUUID(),
      name: clean,
      category,
      checked: false,
      created_at: new Date().toISOString(),
    }
    const next = [created, ...shoppingList]
    saveJson(SHOPPING_KEY, next)
    setShoppingList(next)
  }

  const toggleShoppingItem = (id) => {
    const next = shoppingList.map((item) =>
      item.id === id ? { ...item, checked: !item.checked } : item,
    )
    saveJson(SHOPPING_KEY, next)
    setShoppingList(next)
  }

  const deleteShoppingItem = (id) => {
    const next = shoppingList.filter((item) => item.id !== id)
    saveJson(SHOPPING_KEY, next)
    setShoppingList(next)
  }

  const clearCheckedItems = () => {
    const next = shoppingList.filter((item) => !item.checked)
    saveJson(SHOPPING_KEY, next)
    setShoppingList(next)
  }

  const pendingShoppingCount = shoppingList.filter((i) => !i.checked).length

  return {
    getMeal,
    setMeal,
    shoppingList,
    pendingShoppingCount,
    addShoppingItem,
    toggleShoppingItem,
    deleteShoppingItem,
    clearCheckedItems,
  }
}
