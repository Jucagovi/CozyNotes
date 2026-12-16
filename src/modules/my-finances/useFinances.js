import { useState } from 'react'
import { format } from 'date-fns'

const TX_KEY = 'cozynotes_finance_tx_v1'
const BUDGET_KEY = 'cozynotes_finance_budgets_v1'

export const EXPENSE_CATEGORIES = [
  { id: 'Comida', tone: 'sage', bar: 'bg-cozy-sage-dark' },
  { id: 'Casa', tone: 'peach', bar: 'bg-cozy-peach' },
  { id: 'Mascotas', tone: 'butter', bar: 'bg-cozy-butter' },
  { id: 'Ocio', tone: 'pink', bar: 'bg-cozy-pink' },
  { id: 'Salud', tone: 'lavender', bar: 'bg-cozy-lavender' },
  { id: 'Transporte', tone: 'cream', bar: 'bg-cozy-border/50' },
  { id: 'Caprichos', tone: 'pink', bar: 'bg-cozy-pink' },
]

export const INCOME_CATEGORIES = [
  { id: 'Nómina', tone: 'sage' },
  { id: 'Extra', tone: 'butter' },
  { id: 'Regalo', tone: 'pink' },
  { id: 'Otros', tone: 'cream' },
]

export function getExpenseCategoryMeta(catId) {
  return EXPENSE_CATEGORIES.find((c) => c.id === catId) || EXPENSE_CATEGORIES[0]
}

export function formatEuro(amount) {
  return new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency: 'EUR',
  }).format(Number(amount) || 0)
}

function loadTx() {
  try {
    const raw = window.localStorage.getItem(TX_KEY)
    if (raw) return JSON.parse(raw)
  } catch {
    // ignore
  }
  return []
}

function saveTx(list) {
  try {
    window.localStorage.setItem(TX_KEY, JSON.stringify(list))
  } catch {
    // ignore
  }
}

function loadBudgets() {
  try {
    const raw = window.localStorage.getItem(BUDGET_KEY)
    if (raw) return JSON.parse(raw)
  } catch {
    // ignore
  }
  return {}
}

function saveBudgets(map) {
  try {
    window.localStorage.setItem(BUDGET_KEY, JSON.stringify(map))
  } catch {
    // ignore
  }
}

export function useFinances(monthKey) {
  const [transactions, setTransactions] = useState(() => loadTx())
  const [budgets, setBudgets] = useState(() => loadBudgets())

  const monthTransactions = transactions
    .filter((t) => (t.tx_date || '').startsWith(monthKey))
    .sort((a, b) => b.tx_date.localeCompare(a.tx_date))

  const totalIncome = monthTransactions
    .filter((t) => t.tx_type === 'income')
    .reduce((sum, t) => sum + Number(t.amount || 0), 0)

  const totalExpense = monthTransactions
    .filter((t) => t.tx_type === 'expense')
    .reduce((sum, t) => sum + Number(t.amount || 0), 0)

  const balance = totalIncome - totalExpense

  const expenseByCategory = EXPENSE_CATEGORIES.map((cat) => {
    const spent = monthTransactions
      .filter((t) => t.tx_type === 'expense' && t.category === cat.id)
      .reduce((sum, t) => sum + Number(t.amount || 0), 0)
    const limit = Number(budgets[monthKey]?.[cat.id] || 0)
    return { ...cat, spent, limit }
  })

  const addTransaction = ({
    tx_type = 'expense',
    amount,
    category,
    description = '',
    tx_date = format(new Date(), 'yyyy-MM-dd'),
  }) => {
    const num = Number(amount)
    if (!Number.isFinite(num) || num <= 0) return { error: 'Introduce un importe mayor que 0.' }

    const created = {
      id: crypto.randomUUID(),
      tx_type,
      amount: Math.round(num * 100) / 100,
      category: category || (tx_type === 'income' ? 'Nómina' : 'Comida'),
      description: description.trim(),
      tx_date,
      created_at: new Date().toISOString(),
    }

    const next = [created, ...loadTx()]
    saveTx(next)
    setTransactions(next)
    return { error: null }
  }

  const deleteTransaction = (id) => {
    const next = loadTx().filter((t) => t.id !== id)
    saveTx(next)
    setTransactions(next)
  }

  const setCategoryBudget = (category, limitValue) => {
    const num = Math.max(0, Number(limitValue) || 0)
    setBudgets((prev) => {
      const next = {
        ...prev,
        [monthKey]: {
          ...(prev[monthKey] || {}),
          [category]: num,
        },
      }
      saveBudgets(next)
      return next
    })
  }

  return {
    monthTransactions,
    totalIncome,
    totalExpense,
    balance,
    expenseByCategory,
    addTransaction,
    deleteTransaction,
    setCategoryBudget,
  }
}
