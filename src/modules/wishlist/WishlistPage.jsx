import { useState } from 'react'
import { ArrowLeft, Check, ExternalLink, Gift, Plus, Trash2 } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import guineaPigsEmpty from '@/assets/guinea-pigs-empty.jpg'
import { CozyBadge, CozyButton, CozyWindow } from '@/components/ui'
import { formatEuro } from '@/modules/my-finances/useFinances'
import {
  getWishlistCategoryTone,
  getWishlistPriorityMeta,
  useWishlist,
  WISHLIST_CATEGORIES,
  WISHLIST_PRIORITIES,
} from './useWishlist'

export function WishlistPage() {
  const navigate = useNavigate()
  const { items, pendingTotalEuro, purchasedCount, addItem, togglePurchased, deleteItem } =
    useWishlist()

  const [name, setName] = useState('')
  const [url, setUrl] = useState('')
  const [price, setPrice] = useState('')
  const [category, setCategory] = useState('Caprichos')
  const [priority, setPriority] = useState('media')
  const [notes, setNotes] = useState('')

  const [statusFilter, setStatusFilter] = useState('all')
  const [priorityFilter, setPriorityFilter] = useState('all')

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!name.trim()) return
    addItem({ name, url, price, category, priority, notes })
    setName('')
    setUrl('')
    setPrice('')
    setNotes('')
  }

  const filteredItems = items
    .filter((item) => {
      if (statusFilter === 'pending' && item.purchased) return false
      if (statusFilter === 'purchased' && !item.purchased) return false
      if (priorityFilter !== 'all' && item.priority !== priorityFilter) return false
      return true
    })
    .sort((a, b) => Number(a.purchased) - Number(b.purchased))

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

        <div className="flex flex-wrap items-center gap-2">
          <CozyBadge tone="pink">
            <Gift className="h-3 w-3" /> {items.length - purchasedCount} pendientes
          </CozyBadge>
          <CozyBadge tone="sage">{purchasedCount} conseguidos</CozyBadge>
          {pendingTotalEuro > 0 && (
            <CozyBadge tone="butter">Estimado: {formatEuro(pendingTotalEuro)}</CozyBadge>
          )}
        </div>
      </div>

      <CozyWindow
        title="Lista de Deseos"
        headerTone="pink"
        icon={<Gift className="h-4 w-4" />}
        headerRight={
          <div className="flex items-center gap-1 mr-1">
            {[
              { id: 'all', label: 'Todos' },
              { id: 'pending', label: 'Pendientes' },
              { id: 'purchased', label: 'Conseguidos' },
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
        {/* Formulario añadir deseo */}
        <form
          onSubmit={handleSubmit}
          className="mb-4 rounded-2xl border-2 border-cozy-border/35 bg-white/85 p-3 space-y-2.5"
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="¿Qué te hace ilusión? *"
              className="sm:col-span-2 rounded-xl border border-cozy-border/40 bg-cozy-cream/60 px-3 py-2 text-sm font-bold text-cozy-cocoa outline-none focus:border-cozy-border"
            />
            <input
              type="number"
              min="0"
              step="0.01"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="Precio aprox. (€)"
              className="rounded-xl border border-cozy-border/40 bg-cozy-cream/60 px-3 py-2 text-sm font-bold text-cozy-cocoa outline-none focus:border-cozy-border"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="Enlace a la tienda (opcional)"
              className="rounded-xl border border-cozy-border/40 bg-cozy-cream/60 px-3 py-1.5 text-xs font-semibold text-cozy-cocoa outline-none focus:border-cozy-border"
            />
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Talla, color o nota (opcional)"
              className="rounded-xl border border-cozy-border/40 bg-cozy-cream/60 px-3 py-1.5 text-xs font-semibold text-cozy-cocoa outline-none focus:border-cozy-border"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <label className="flex items-center gap-1.5 font-bold text-cozy-cocoa-light">
                Categoría:
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="rounded-full border border-cozy-border/40 bg-cozy-cream px-2.5 py-0.5 font-bold text-cozy-cocoa outline-none cursor-pointer"
                >
                  {WISHLIST_CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.id}
                    </option>
                  ))}
                </select>
              </label>

              <div className="flex items-center gap-1">
                <span className="font-bold text-cozy-cocoa-light">Prioridad:</span>
                {WISHLIST_PRIORITIES.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setPriority(p.id)}
                    className={`rounded-full border px-2.5 py-0.5 font-bold cursor-pointer ${
                      priority === p.id
                        ? 'border-cozy-border bg-cozy-pink-soft text-cozy-cocoa'
                        : 'border-cozy-border/30 bg-cozy-cream text-cozy-cocoa-light'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <CozyButton
              type="submit"
              size="sm"
              variant="primary"
              icon={<Plus className="h-3.5 w-3.5" />}
            >
              Añadir deseo
            </CozyButton>
          </div>
        </form>

        {/* Filtro rápido por prioridad */}
        <div className="mb-4 flex flex-wrap items-center gap-1.5 text-xs">
          <span className="font-bold text-cozy-cocoa-light">Filtrar prioridad:</span>
          {[
            { id: 'all', label: 'Todas' },
            ...WISHLIST_PRIORITIES.map((p) => ({ id: p.id, label: p.label })),
          ].map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setPriorityFilter(f.id)}
              className={`rounded-full border px-2.5 py-0.5 font-bold cursor-pointer ${
                priorityFilter === f.id
                  ? 'border-cozy-border bg-cozy-sage text-cozy-cocoa'
                  : 'border-cozy-border/25 bg-cozy-cream text-cozy-cocoa-light'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Tarjetas de deseos */}
        {filteredItems.length === 0 ? (
          <div className="flex flex-col items-center text-center py-8">
            <img
              src={guineaPigsEmpty}
              alt="Dos cobayas descansando"
              className="h-32 w-32 rounded-2xl object-cover mix-blend-multiply mb-2"
            />
            <p className="text-sm font-extrabold text-cozy-cocoa">
              Tu lista de deseos está vacía en esta vista
            </p>
            <p className="text-xs font-semibold text-cozy-cocoa-light mt-1">
              Guarda aquí ideas de regalos, caprichos o cositas para casa ♡
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filteredItems.map((item) => {
              const prioMeta = getWishlistPriorityMeta(item.priority)
              return (
                <article
                  key={item.id}
                  className={`flex flex-col justify-between gap-3 rounded-2xl border-2 p-3.5 transition-all ${
                    item.purchased
                      ? 'border-cozy-sage-dark/70 bg-cozy-sage-soft/55'
                      : 'border-cozy-border/35 bg-white/90 hover:border-cozy-border/70'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <h3
                        className={`text-sm font-extrabold ${
                          item.purchased
                            ? 'line-through text-cozy-cocoa-light'
                            : 'text-cozy-cocoa'
                        }`}
                      >
                        {item.name}
                      </h3>
                      {item.price != null && (
                        <span className="shrink-0 font-pixel text-sm text-cozy-cocoa">
                          {formatEuro(item.price)}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <CozyBadge tone={getWishlistCategoryTone(item.category)} className="text-[10px]">
                        {item.category}
                      </CozyBadge>
                      <CozyBadge tone={prioMeta.tone} className="text-[10px]">
                        Prioridad {prioMeta.label}
                      </CozyBadge>
                      {item.purchased && (
                        <CozyBadge tone="sage" className="text-[10px]">
                          Conseguido ♡
                        </CozyBadge>
                      )}
                    </div>

                    {item.notes && (
                      <p className="text-xs font-semibold text-cozy-cocoa-light">{item.notes}</p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-cozy-border/15 pt-2.5">
                    <div className="flex items-center gap-1.5">
                      <CozyButton
                        size="sm"
                        variant={item.purchased ? 'secondary' : 'primary'}
                        icon={<Check className="h-3.5 w-3.5" />}
                        onClick={() => togglePurchased(item.id)}
                      >
                        {item.purchased ? 'Marcar pendiente' : '¡Conseguido!'}
                      </CozyButton>

                      {item.url && (
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-full border-2 border-cozy-border/50 bg-cozy-cream px-3 py-1 text-xs font-bold text-cozy-cocoa hover:bg-cozy-paper"
                        >
                          <span>Enlace</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => deleteItem(item.id)}
                      aria-label="Eliminar deseo"
                      className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-cozy-border/30 bg-cozy-cream text-[#8b3232] hover:bg-white cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </CozyWindow>
    </div>
  )
}
