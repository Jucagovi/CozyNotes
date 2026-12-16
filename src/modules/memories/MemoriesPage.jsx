import { useState } from 'react'
import { format, parseISO } from 'date-fns'
import { es } from 'date-fns/locale'
import { ArrowLeft, Calendar, Camera, ImagePlus, Plus, Trash2 } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import guineaPigsEmpty from '@/assets/guinea-pigs-empty.jpg'
import { CozyBadge, CozyButton, CozyModal, CozyWindow } from '@/components/ui'
import {
  compressImageFile,
  getMemoryTagTone,
  MEMORY_TAGS,
  useMemories,
} from './useMemories'

export function MemoriesPage() {
  const navigate = useNavigate()
  const { memories, addMemory, deleteMemory } = useMemories()

  const [tagFilter, setTagFilter] = useState('Todas')
  const [createOpen, setCreateOpen] = useState(false)
  const [selectedMemory, setSelectedMemory] = useState(null)

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [memoryDate, setMemoryDate] = useState(() => format(new Date(), 'yyyy-MM-dd'))
  const [tag, setTag] = useState('Especial')
  const [photoPreview, setPhotoPreview] = useState('')
  const [processingImg, setProcessingImg] = useState(false)
  const [formError, setFormError] = useState(null)

  const filteredMemories = memories.filter((m) =>
    tagFilter === 'Todas' ? true : m.tag === tagFilter,
  )

  const resetForm = () => {
    setTitle('')
    setDescription('')
    setMemoryDate(format(new Date(), 'yyyy-MM-dd'))
    setTag('Especial')
    setPhotoPreview('')
    setFormError(null)
  }

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setFormError(null)
    setProcessingImg(true)
    try {
      const compressed = await compressImageFile(file)
      setPhotoPreview(compressed)
    } catch (err) {
      setFormError(err.message || 'No se pudo procesar la foto.')
    } finally {
      setProcessingImg(false)
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    setFormError(null)
    const result = addMemory({
      title,
      description,
      memory_date: memoryDate,
      tag,
      photo_url: photoPreview,
    })
    if (result.error) {
      setFormError(result.error)
      return
    }
    setCreateOpen(false)
    resetForm()
  }

  const handleDelete = (id) => {
    deleteMemory(id)
    if (selectedMemory?.id === id) setSelectedMemory(null)
  }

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

        <div className="flex items-center gap-2">
          <CozyBadge tone="pink">
            <Camera className="h-3 w-3" /> {memories.length} recuerdos
          </CozyBadge>
          <CozyButton
            size="sm"
            variant="primary"
            icon={<Plus className="h-4 w-4" />}
            onClick={() => {
              resetForm()
              setCreateOpen(true)
            }}
          >
            Nuevo recuerdo
          </CozyButton>
        </div>
      </div>

      <CozyWindow
        title="Álbum de Recuerdos"
        headerTone="pink"
        icon={<Camera className="h-4 w-4" />}
      >
        {/* Filtros de etiqueta */}
        <div className="mb-5 flex flex-wrap items-center gap-1.5">
          {['Todas', ...MEMORY_TAGS.map((t) => t.id)].map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTagFilter(t)}
              className={`rounded-full border px-2.5 py-0.5 text-xs font-bold cursor-pointer transition-colors ${
                tagFilter === t
                  ? 'border-cozy-border bg-cozy-pink-soft text-cozy-cocoa'
                  : 'border-cozy-border/25 bg-cozy-cream text-cozy-cocoa-light hover:bg-cozy-paper'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {filteredMemories.length === 0 ? (
          <div className="flex flex-col items-center text-center py-8">
            <img
              src={guineaPigsEmpty}
              alt="Dos cobayas descansando"
              className="h-32 w-32 rounded-2xl object-cover mix-blend-multiply mb-2"
            />
            <p className="text-sm font-extrabold text-cozy-cocoa">
              Tu álbum de recuerdos está esperando su primera foto
            </p>
            <p className="text-xs font-semibold text-cozy-cocoa-light mt-1 mb-4">
              Guarda fotos bonitas, fechas especiales y momentos con las cobayas ♡
            </p>
            <CozyButton
              variant="primary"
              size="sm"
              onClick={() => {
                resetForm()
                setCreateOpen(true)
              }}
            >
              + Añadir primer recuerdo
            </CozyButton>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredMemories.map((memory, idx) => {
              const tiltClass =
                idx % 3 === 0 ? 'sm:-rotate-1' : idx % 3 === 1 ? 'sm:rotate-1' : ''
              return (
                <article
                  key={memory.id}
                  onClick={() => setSelectedMemory(memory)}
                  className={`group cursor-pointer rounded-2xl border-2 border-cozy-border/40 bg-white p-3 pb-4 shadow-cozy-sm transition-all hover:rotate-0 hover:-translate-y-1 hover:border-cozy-border hover:shadow-cozy ${tiltClass}`}
                >
                  {/* Marco foto estilo Polaroid */}
                  <div className="aspect-4/3 w-full overflow-hidden rounded-xl border border-cozy-border/25 bg-cozy-paper flex items-center justify-center">
                    {memory.photo_url ? (
                      <img
                        src={memory.photo_url}
                        alt={memory.title}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex flex-col items-center text-cozy-cocoa-light/60">
                        <Camera className="h-8 w-8 mb-1" />
                        <span className="text-[11px] font-bold">Recuerdo sin foto</span>
                      </div>
                    )}
                  </div>

                  <div className="mt-3 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <CozyBadge tone={getMemoryTagTone(memory.tag)} className="text-[10px]">
                        {memory.tag}
                      </CozyBadge>
                      <span className="text-[11px] font-bold text-cozy-cocoa-light">
                        {format(parseISO(memory.memory_date), "d 'de' MMM yyyy", { locale: es })}
                      </span>
                    </div>
                    <h3 className="font-hand text-2xl text-cozy-cocoa leading-tight truncate">
                      {memory.title}
                    </h3>
                    {memory.description && (
                      <p className="text-xs font-semibold text-cozy-cocoa-light line-clamp-2">
                        {memory.description}
                      </p>
                    )}
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </CozyWindow>

      {/* Modal crear recuerdo */}
      <CozyModal
        open={createOpen}
        onClose={() => {
          setCreateOpen(false)
          resetForm()
        }}
        title="Guardar Nuevo Recuerdo"
        headerTone="pink"
        icon={<Camera className="h-4 w-4" />}
      >
        <form onSubmit={handleSubmit} className="space-y-3">
          <label className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-cozy-border/45 bg-cozy-paper/60 p-4 text-center cursor-pointer hover:bg-cozy-paper transition-colors">
            {photoPreview ? (
              <img
                src={photoPreview}
                alt="Vista previa"
                className="max-h-48 rounded-xl border border-cozy-border/30 object-cover"
              />
            ) : (
              <>
                <ImagePlus className="h-7 w-7 text-cozy-cocoa-light mb-1" />
                <span className="text-xs font-extrabold text-cozy-cocoa">
                  {processingImg ? 'Optimizando imagen...' : 'Toca para subir una foto (opcional)'}
                </span>
                <span className="text-[11px] font-semibold text-cozy-cocoa-light mt-0.5">
                  Se comprime automáticamente para cargar rápido en el Pixel
                </span>
              </>
            )}
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
          </label>

          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Título del recuerdo *"
            className="w-full rounded-xl border border-cozy-border/40 bg-white px-3 py-2 text-sm font-bold text-cozy-cocoa outline-none focus:border-cozy-border"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <input
              type="date"
              required
              value={memoryDate}
              onChange={(e) => e.target.value && setMemoryDate(e.target.value)}
              className="rounded-xl border border-cozy-border/40 bg-white px-3 py-2 text-sm font-bold text-cozy-cocoa outline-none"
            />
            <select
              value={tag}
              onChange={(e) => setTag(e.target.value)}
              className="rounded-xl border border-cozy-border/40 bg-white px-3 py-2 text-sm font-bold text-cozy-cocoa outline-none cursor-pointer"
            >
              {MEMORY_TAGS.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.id}
                </option>
              ))}
            </select>
          </div>

          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Cuenta un poquito qué hizo especial este momento..."
            className="w-full resize-none rounded-xl border border-cozy-border/40 bg-white px-3 py-2 text-sm text-cozy-cocoa outline-none focus:border-cozy-border"
          />

          {formError && <p className="text-xs font-bold text-[#8b3232]">{formError}</p>}

          <div className="flex justify-end gap-2 pt-1">
            <CozyButton
              size="sm"
              variant="secondary"
              onClick={() => {
                setCreateOpen(false)
                resetForm()
              }}
            >
              Cancelar
            </CozyButton>
            <CozyButton type="submit" size="sm" variant="primary" disabled={processingImg}>
              Guardar recuerdo
            </CozyButton>
          </div>
        </form>
      </CozyModal>

      {/* Modal detalle de recuerdo */}
      <CozyModal
        open={Boolean(selectedMemory)}
        onClose={() => setSelectedMemory(null)}
        title={selectedMemory?.title || 'Recuerdo'}
        headerTone="pink"
        icon={<Camera className="h-4 w-4" />}
        footer={
          selectedMemory && (
            <div className="flex w-full items-center justify-between">
              <CozyButton
                size="sm"
                variant="secondary"
                icon={<Trash2 className="h-3.5 w-3.5 text-[#8b3232]" />}
                onClick={() => handleDelete(selectedMemory.id)}
              >
                Eliminar
              </CozyButton>
              <CozyButton size="sm" variant="primary" onClick={() => setSelectedMemory(null)}>
                Cerrar
              </CozyButton>
            </div>
          )
        }
      >
        {selectedMemory && (
          <div className="space-y-3">
            {selectedMemory.photo_url && (
              <img
                src={selectedMemory.photo_url}
                alt={selectedMemory.title}
                className="max-h-[50dvh] w-full rounded-2xl border-2 border-cozy-border/30 object-contain bg-cozy-paper"
              />
            )}
            <div className="flex flex-wrap items-center gap-2">
              <CozyBadge tone={getMemoryTagTone(selectedMemory.tag)}>
                {selectedMemory.tag}
              </CozyBadge>
              <span className="inline-flex items-center gap-1 text-xs font-bold text-cozy-cocoa-light">
                <Calendar className="h-3.5 w-3.5" />
                {format(parseISO(selectedMemory.memory_date), "EEEE, d 'de' MMMM yyyy", {
                  locale: es,
                })}
              </span>
            </div>
            {selectedMemory.description && (
              <p className="text-sm text-cozy-cocoa whitespace-pre-wrap leading-relaxed">
                {selectedMemory.description}
              </p>
            )}
          </div>
        )}
      </CozyModal>
    </div>
  )
}
