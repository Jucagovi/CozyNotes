import { useState } from 'react'
import { addMonths, format, parseISO, subMonths } from 'date-fns'
import { es } from 'date-fns/locale'
import {
  ArrowDownCircle,
  ArrowLeft,
  ArrowUpCircle,
  ChevronLeft,
  ChevronRight,
  PieChart,
  Plus,
  Trash2,
  Wallet,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import guineaPigsEmpty from '@/assets/guinea-pigs-empty.jpg'
import { CozyBadge, CozyButton, CozyCard, CozyWindow } from '@/components/ui'
import {
  EXPENSE_CATEGORIES,
  formatEuro,
  getExpenseCategoryMeta,
  INCOME_CATEGORIES,
  useFinances,
} from './useFinances'

export function MyFinancesPage() {
  const navigate = useNavigate()
  const [monthDate, setMonthDate] = useState(() => new Date())
  const monthKey = format(monthDate, 'yyyy-MM')

  const {
    monthTransactions,
    totalIncome,
    totalExpense,
    balance,
    expenseByCategory,
    addTransaction,
    deleteTransaction,
    setCategoryBudget,
  } = useFinances(monthKey)

  const [txType, setTxType] = useState('expense')
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState('Comida')
  const [description, setDescription] = useState('')
  const [txDate, setTxDate] = useState(() => format(new Date(), 'yyyy-MM-dd'))
  const [filterType, setFilterType] = useState('all')

  const monthLabelRaw = format(monthDate, 'MMMM yyyy', { locale: es })
  const monthLabel = monthLabelRaw.charAt(0).toUpperCase() + monthLabelRaw.slice(1)

  const availableCategories = txType === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES

  const handleTypeChange = (nextType) => {
    setTxType(nextType)
    setCategory(nextType === 'income' ? INCOME_CATEGORIES[0].id : EXPENSE_CATEGORIES[0].id)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!amount) return
    const result = addTransaction({
      tx_type: txType,
      amount,
      category,
      description,
      tx_date: txDate,
    })
    if (!result.error) {
      setAmount('')
      setDescription('')
    }
  }

  const filteredTx = monthTransactions.filter((t) => {
    if (filterType === 'expense') return t.tx_type === 'expense'
    if (filterType === 'income') return t.tx_type === 'income'
    return true
  })

  return (
    <div className="mx-auto max-w-5xl space-y-4">
      {/* Cabecera */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <CozyButton
          size="sm"
          variant="secondary"
          icon={<ArrowLeft className="h-3.5 w-3.5" />}
          onClick={() => navigate('/')}
        >
          Volver al Home
        </CozyButton>

        <div className="flex items-center gap-1.5">
          <CozyButton
            size="sm"
            variant="secondary"
            onClick={() => setMonthDate((m) => subMonths(m, 1))}
            aria-label="Mes anterior"
          >
            <ChevronLeft className="h-4 w-4" />
          </CozyButton>
          <CozyBadge tone="sage" className="px-3 py-1 text-xs">
            {monthLabel}
          </CozyBadge>
          <CozyButton
            size="sm"
            variant="secondary"
            onClick={() => setMonthDate((m) => addMonths(m, 1))}
            aria-label="Mes siguiente"
          >
            <ChevronRight className="h-4 w-4" />
          </CozyButton>
        </div>
      </div>

      {/* Tarjetas de resumen mensual */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <CozyCard className="p-3.5 bg-cozy-sage-soft/90">
          <div className="flex items-center gap-2 text-xs font-extrabold text-cozy-cocoa-light">
            <ArrowUpCircle className="h-4 w-4 text-[#4a7c59]" />
            <span>Ingresos del mes</span>
          </div>
          <p className="mt-1 font-pixel text-xl text-cozy-cocoa">{formatEuro(totalIncome)}</p>
        </CozyCard>

        <CozyCard className="p-3.5 bg-cozy-pink-soft/90">
          <div className="flex items-center gap-2 text-xs font-extrabold text-cozy-cocoa-light">
            <ArrowDownCircle className="h-4 w-4 text-[#a84a4a]" />
            <span>Gastos del mes</span>
          </div>
          <p className="mt-1 font-pixel text-xl text-cozy-cocoa">{formatEuro(totalExpense)}</p>
        </CozyCard>

        <CozyCard className="p-3.5 bg-cozy-butter/70">
          <div className="flex items-center gap-2 text-xs font-extrabold text-cozy-cocoa-light">
            <Wallet className="h-4 w-4 text-cozy-cocoa" />
            <span>Balance mensual</span>
          </div>
          <p
            className={`mt-1 font-pixel text-xl ${
              balance >= 0 ? 'text-cozy-forest' : 'text-[#8b3232]'
            }`}
          >
            {formatEuro(balance)}
          </p>
        </CozyCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Nuevo movimiento + listado */}
        <div className="lg:col-span-7 space-y-4">
          <CozyWindow
            title="Registrar Movimiento"
            headerTone="sage"
            icon={<Wallet className="h-4 w-4" />}
          >
            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleTypeChange('expense')}
                  className={`rounded-xl border-2 py-2 text-xs font-extrabold cursor-pointer transition-all ${
                    txType === 'expense'
                      ? 'border-cozy-border bg-cozy-pink text-cozy-cocoa shadow-cozy-sm'
                      : 'border-cozy-border/30 bg-white/80 text-cozy-cocoa-light'
                  }`}
                >
                  − Gasto
                </button>
                <button
                  type="button"
                  onClick={() => handleTypeChange('income')}
                  className={`rounded-xl border-2 py-2 text-xs font-extrabold cursor-pointer transition-all ${
                    txType === 'income'
                      ? 'border-cozy-border bg-cozy-sage text-cozy-cocoa shadow-cozy-sm'
                      : 'border-cozy-border/30 bg-white/80 text-cozy-cocoa-light'
                  }`}
                >
                  + Ingreso
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="Importe (€)"
                  className="rounded-xl border border-cozy-border/40 bg-white/90 px-3 py-2 text-sm font-extrabold text-cozy-cocoa outline-none focus:border-cozy-border"
                />
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="rounded-xl border border-cozy-border/40 bg-white/90 px-3 py-2 text-sm font-bold text-cozy-cocoa outline-none cursor-pointer"
                >
                  {availableCategories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.id}
                    </option>
                  ))}
                </select>
                <input
                  type="date"
                  value={txDate}
                  onChange={(e) => e.target.value && setTxDate(e.target.value)}
                  className="rounded-xl border border-cozy-border/40 bg-white/90 px-3 py-2 text-sm font-bold text-cozy-cocoa outline-none"
                />
              </div>

              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Concepto (ej. Compra supermercado, heno cobayas, café...)"
                  className="flex-1 rounded-xl border border-cozy-border/40 bg-white/90 px-3 py-2 text-sm font-semibold text-cozy-cocoa outline-none focus:border-cozy-border"
                />
                <CozyButton
                  type="submit"
                  variant="primary"
                  size="md"
                  icon={<Plus className="h-4 w-4" />}
                >
                  Guardar
                </CozyButton>
              </div>
            </form>
          </CozyWindow>

          <CozyWindow
            title={`Movimientos de ${monthLabel}`}
            headerTone="cream"
            icon={<Wallet className="h-4 w-4" />}
            headerRight={
              <div className="flex items-center gap-1 mr-1">
                {[
                  { id: 'all', label: 'Todos' },
                  { id: 'expense', label: 'Gastos' },
                  { id: 'income', label: 'Ingresos' },
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setFilterType(f.id)}
                    className={`rounded-full px-2 py-0.5 text-[11px] font-extrabold cursor-pointer ${
                      filterType === f.id
                        ? 'bg-cozy-sage border border-cozy-border text-cozy-cocoa'
                        : 'text-cozy-cocoa-light hover:bg-cozy-paper'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            }
          >
            {filteredTx.length === 0 ? (
              <div className="flex flex-col items-center text-center py-6">
                <img
                  src={guineaPigsEmpty}
                  alt="Dos cobayas descansando"
                  className="h-24 w-24 rounded-2xl object-cover mix-blend-multiply mb-2"
                />
                <p className="text-xs font-bold text-cozy-cocoa-light">
                  Sin movimientos registrados en {monthLabel}.
                </p>
              </div>
            ) : (
              <ul className="space-y-2 max-h-[45dvh] overflow-y-auto pr-1">
                {filteredTx.map((tx) => {
                  const isIncome = tx.tx_type === 'income'
                  const catMeta = isIncome
                    ? { tone: 'sage' }
                    : getExpenseCategoryMeta(tx.category)
                  return (
                    <li
                      key={tx.id}
                      className="flex items-center justify-between gap-2 rounded-2xl border border-cozy-border/25 bg-white/90 px-3 py-2"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <CozyBadge tone={catMeta.tone} className="text-[10px]">
                            {tx.category}
                          </CozyBadge>
                          <span className="truncate text-sm font-extrabold text-cozy-cocoa">
                            {tx.description || tx.category}
                          </span>
                        </div>
                        <p className="text-[11px] font-semibold text-cozy-cocoa-light mt-0.5">
                          {format(parseISO(tx.tx_date), "d 'de' MMM yyyy", { locale: es })}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <span
                          className={`text-sm font-extrabold ${
                            isIncome ? 'text-[#3f7a4d]' : 'text-[#9e4747]'
                          }`}
                        >
                          {isIncome ? '+' : '−'}
                          {formatEuro(tx.amount)}
                        </span>
                        <button
                          type="button"
                          onClick={() => deleteTransaction(tx.id)}
                          aria-label="Eliminar movimiento"
                          className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-cozy-border/25 bg-cozy-cream text-[#8b3232] hover:bg-white cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </li>
                  )
                })}
              </ul>
            )}
          </CozyWindow>
        </div>

        {/* Presupuestos suaves y resumen por categoría */}
        <div className="lg:col-span-5">
          <CozyWindow
            title="Presupuestos Suaves y Categorías"
            headerTone="butter"
            icon={<PieChart className="h-4 w-4" />}
          >
            <p className="text-xs font-semibold text-cozy-cocoa-light mb-3">
              Define un límite orientativo mensual (en €) para cada categoría y visualiza tu ritmo
              de gasto sin agobios.
            </p>

            <div className="space-y-3">
              {expenseByCategory.map((cat) => {
                const sharePct =
                  totalExpense > 0 ? Math.round((cat.spent / totalExpense) * 100) : 0
                const budgetPct =
                  cat.limit > 0 ? Math.min(100, Math.round((cat.spent / cat.limit) * 100)) : sharePct
                const overBudget = cat.limit > 0 && cat.spent > cat.limit

                return (
                  <div
                    key={cat.id}
                    className="rounded-2xl border border-cozy-border/25 bg-white/85 p-2.5 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <CozyBadge tone={cat.tone} className="text-[10px]">
                          {cat.id}
                        </CozyBadge>
                        <span className="text-xs font-extrabold text-cozy-cocoa">
                          {formatEuro(cat.spent)}
                        </span>
                      </div>

                      <label className="flex items-center gap-1 text-[11px] font-bold text-cozy-cocoa-light">
                        <span>Meta:</span>
                        <input
                          type="number"
                          min="0"
                          step="10"
                          value={cat.limit || ''}
                          onChange={(e) => setCategoryBudget(cat.id, e.target.value)}
                          placeholder="—"
                          className="w-16 rounded-lg border border-cozy-border/35 bg-cozy-cream px-1.5 py-0.5 text-right text-xs font-bold text-cozy-cocoa outline-none"
                        />
                        <span>€</span>
                      </label>
                    </div>

                    <div className="h-2.5 w-full overflow-hidden rounded-full border border-cozy-border/25 bg-cozy-paper">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          overBudget ? 'bg-[#d97b7b]' : cat.bar
                        }`}
                        style={{ width: `${budgetPct}%` }}
                      />
                    </div>

                    <div className="flex items-center justify-between text-[10px] font-bold text-cozy-cocoa-light">
                      <span>{sharePct}% del gasto total</span>
                      {cat.limit > 0 && (
                        <span className={overBudget ? 'text-[#9e4747]' : ''}>
                          {overBudget
                            ? `Superado por ${formatEuro(cat.spent - cat.limit)}`
                            : `Quedan ${formatEuro(cat.limit - cat.spent)}`}
                        </span>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </CozyWindow>
        </div>
      </div>
    </div>
  )
}
