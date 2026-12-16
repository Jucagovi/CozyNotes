import { useMemo, useState } from 'react'
import { addDays, addWeeks, format, isToday, startOfWeek, subWeeks } from 'date-fns'
import { es } from 'date-fns/locale'
import {
  ArrowLeft,
  Check,
  ChevronLeft,
  ChevronRight,
  Plus,
  ShoppingBasket,
  Trash2,
  Utensils,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { CozyBadge, CozyButton, CozyWindow } from '@/components/ui'
import {
  getShoppingTone,
  MEAL_SLOTS,
  SHOPPING_CATEGORIES,
  useMealPlanner,
} from './useMealPlanner'

export function MealPlannerPage() {
  const navigate = useNavigate()
  const [weekAnchor, setWeekAnchor] = useState(() => startOfWeek(new Date(), { weekStartsOn: 1 }))
  const [itemName, setItemName] = useState('')
  const [itemCategory, setItemCategory] = useState('Fruta y verdura')

  const {
    getMeal,
    setMeal,
    shoppingList,
    pendingShoppingCount,
    addShoppingItem,
    toggleShoppingItem,
    deleteShoppingItem,
    clearCheckedItems,
  } = useMealPlanner()

  const weekDays = useMemo(
    () =>
      Array.from({ length: 7 }, (_, i) => {
        const date = addDays(weekAnchor, i)
        return {
          date,
          iso: format(date, 'yyyy-MM-dd'),
          dayName: format(date, 'EEEE', { locale: es }),
          shortDate: format(date, 'd MMM', { locale: es }),
          isToday: isToday(date),
        }
      }),
    [weekAnchor],
  )

  const weekRangeLabel = `${format(weekAnchor, 'd MMM', { locale: es })} – ${format(
    weekDays[6].date,
    'd MMM yyyy',
    { locale: es },
  )}`

  const handleAddShopping = (e) => {
    e.preventDefault()
    if (!itemName.trim()) return
    addShoppingItem({ name: itemName, category: itemCategory })
    setItemName('')
  }

  const sortedShopping = [...shoppingList].sort((a, b) => Number(a.checked) - Number(b.checked))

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

        <div className="flex flex-wrap items-center gap-1.5">
          <CozyButton
            size="sm"
            variant="secondary"
            onClick={() => setWeekAnchor((w) => subWeeks(w, 1))}
            aria-label="Semana anterior"
          >
            <ChevronLeft className="h-4 w-4" />
          </CozyButton>
          <CozyButton
            size="sm"
            variant="primary"
            onClick={() => setWeekAnchor(startOfWeek(new Date(), { weekStartsOn: 1 }))}
          >
            Esta semana
          </CozyButton>
          <CozyButton
            size="sm"
            variant="secondary"
            onClick={() => setWeekAnchor((w) => addWeeks(w, 1))}
            aria-label="Semana siguiente"
          >
            <ChevronRight className="h-4 w-4" />
          </CozyButton>
          <CozyBadge tone="sage">{weekRangeLabel}</CozyBadge>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
        {/* Menú semanal */}
        <div className="xl:col-span-8">
          <CozyWindow
            title={`Menú Semanal · ${weekRangeLabel}`}
            headerTone="sage"
            icon={<Utensils className="h-4 w-4" />}
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {weekDays.map((day) => {
                const title = day.dayName.charAt(0).toUpperCase() + day.dayName.slice(1)
                return (
                  <article
                    key={day.iso}
                    className={`rounded-2xl border-2 p-3 space-y-2 ${
                      day.isToday
                        ? 'border-cozy-border bg-cozy-pink-soft/55'
                        : 'border-cozy-border/30 bg-white/85'
                    }`}
                  >
                    <div className="flex items-center justify-between border-b border-cozy-border/15 pb-1.5">
                      <h3 className="text-sm font-extrabold text-cozy-cocoa">{title}</h3>
                      <span className="text-[11px] font-bold text-cozy-cocoa-light">
                        {day.shortDate}
                      </span>
                    </div>

                    <div className="space-y-1.5">
                      {MEAL_SLOTS.map((slot) => (
                        <label key={slot.id} className="flex items-center gap-2 text-xs">
                          <span className="w-20 shrink-0 font-bold text-cozy-cocoa-light">
                            {slot.emoji} {slot.label}
                          </span>
                          <input
                            type="text"
                            value={getMeal(day.iso, slot.id)}
                            onChange={(e) => setMeal(day.iso, slot.id, e.target.value)}
                            placeholder="—"
                            className="flex-1 rounded-lg border border-cozy-border/25 bg-cozy-cream/70 px-2 py-1 text-xs font-semibold text-cozy-cocoa outline-none focus:border-cozy-border focus:bg-white"
                          />
                        </label>
                      ))}
                    </div>
                  </article>
                )
              })}
            </div>
          </CozyWindow>
        </div>

        {/* Lista de la compra interactiva */}
        <div className="xl:col-span-4">
          <CozyWindow
            title={`Lista de la Compra (${pendingShoppingCount})`}
            headerTone="butter"
            icon={<ShoppingBasket className="h-4 w-4" />}
            headerRight={
              shoppingList.some((i) => i.checked) && (
                <button
                  type="button"
                  onClick={clearCheckedItems}
                  className="text-[11px] font-bold text-cozy-cocoa underline cursor-pointer mr-1"
                >
                  Limpiar
                </button>
              )
            }
          >
            <form onSubmit={handleAddShopping} className="space-y-2 mb-3">
              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={itemName}
                  onChange={(e) => setItemName(e.target.value)}
                  placeholder="Ej. Pimientos, leche, heno..."
                  className="flex-1 rounded-xl border border-cozy-border/40 bg-white/90 px-3 py-1.5 text-sm font-semibold text-cozy-cocoa outline-none focus:border-cozy-border"
                />
                <CozyButton
                  type="submit"
                  size="sm"
                  variant="primary"
                  icon={<Plus className="h-3.5 w-3.5" />}
                >
                  Añadir
                </CozyButton>
              </div>

              <div className="flex flex-wrap gap-1">
                {SHOPPING_CATEGORIES.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setItemCategory(c.id)}
                    className={`rounded-full border px-2 py-0.5 text-[10px] font-bold cursor-pointer ${
                      itemCategory === c.id
                        ? 'border-cozy-border bg-cozy-sage text-cozy-cocoa'
                        : 'border-cozy-border/25 bg-cozy-cream text-cozy-cocoa-light'
                    }`}
                  >
                    {c.id}
                  </button>
                ))}
              </div>
            </form>

            {sortedShopping.length === 0 ? (
              <p className="text-center text-xs font-semibold text-cozy-cocoa-light py-6">
                Tu lista de la compra está vacía. Añade ingredientes para llevarlos a mano en el
                Pixel 🛒
              </p>
            ) : (
              <ul className="space-y-1.5 max-h-[60dvh] overflow-y-auto pr-1">
                {sortedShopping.map((item) => (
                  <li
                    key={item.id}
                    className={`flex items-center justify-between gap-2 rounded-xl border px-2.5 py-2 transition-colors ${
                      item.checked
                        ? 'border-cozy-border/15 bg-cozy-paper/60'
                        : 'border-cozy-border/30 bg-white/90'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => toggleShoppingItem(item.id)}
                      className="flex items-center gap-2 min-w-0 flex-1 text-left cursor-pointer"
                    >
                      <span
                        className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 ${
                          item.checked
                            ? 'border-cozy-border bg-cozy-sage text-cozy-cocoa'
                            : 'border-cozy-border/50 bg-cozy-cream'
                        }`}
                      >
                        {item.checked && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                      </span>
                      <div className="min-w-0">
                        <p
                          className={`truncate text-xs font-extrabold ${
                            item.checked
                              ? 'line-through text-cozy-cocoa-light/70'
                              : 'text-cozy-cocoa'
                          }`}
                        >
                          {item.name}
                        </p>
                        <CozyBadge tone={getShoppingTone(item.category)} className="text-[9px] mt-0.5">
                          {item.category}
                        </CozyBadge>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => deleteShoppingItem(item.id)}
                      aria-label="Eliminar artículo"
                      className="text-cozy-cocoa-light hover:text-[#8b3232] cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </CozyWindow>
        </div>
      </div>
    </div>
  )
}
