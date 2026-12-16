import { useState } from 'react'
import { addDays, format, parseISO, subDays } from 'date-fns'
import { es } from 'date-fns/locale'
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Pencil,
  Plus,
  Sun,
  Trash2,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import guineaPigsEmpty from '@/assets/guinea-pigs-empty.jpg'
import { CozyBadge, CozyButton, CozyCard, CozyWindow } from '@/components/ui'
import { TASK_CATEGORIES, TASK_PRIORITIES, useTasks } from './useTasks'

function getCategoryTone(categoryId) {
  return TASK_CATEGORIES.find((c) => c.id === categoryId)?.tone || 'cream'
}

function getPriorityMeta(priorityId) {
  return TASK_PRIORITIES.find((p) => p.id === priorityId) || TASK_PRIORITIES[1]
}

export function MyDayPage() {
  const navigate = useNavigate()
  const todayStr = format(new Date(), 'yyyy-MM-dd')
  const [selectedDate, setSelectedDate] = useState(todayStr)
  const [filter, setFilter] = useState('all')
  const [title, setTitle] = useState('')
  const [priority, setPriority] = useState('media')
  const [category, setCategory] = useState('Personal')
  const [editingId, setEditingId] = useState(null)
  const [editDraft, setEditDraft] = useState('')

  const {
    tasks,
    completedCount,
    totalCount,
    addTask,
    updateTask,
    toggleTask,
    moveToNextDay,
    reorderTask,
    deleteTask,
  } = useTasks(selectedDate)

  const progress = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0

  const filteredTasks = tasks.filter((t) => {
    if (filter === 'pending') return !t.completed
    if (filter === 'completed') return t.completed
    return true
  })

  const handleAdd = (e) => {
    e.preventDefault()
    if (!title.trim()) return
    addTask({ title, due_date: selectedDate, priority, category })
    setTitle('')
  }

  const startEdit = (task) => {
    setEditingId(task.id)
    setEditDraft(task.title)
  }

  const saveEdit = (taskId) => {
    if (editDraft.trim()) {
      updateTask(taskId, { title: editDraft })
    }
    setEditingId(null)
    setEditDraft('')
  }

  const formattedDay = format(parseISO(selectedDate), "EEEE, d 'de' MMMM", { locale: es })
  const dayHeading = formattedDay.charAt(0).toUpperCase() + formattedDay.slice(1)

  return (
    <div className="mx-auto max-w-4xl space-y-4">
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

        <div className="flex flex-wrap items-center gap-1.5">
          <CozyButton
            size="sm"
            variant="secondary"
            onClick={() =>
              setSelectedDate(format(subDays(parseISO(selectedDate), 1), 'yyyy-MM-dd'))
            }
            aria-label="Día anterior"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </CozyButton>
          <CozyButton
            size="sm"
            variant={selectedDate === todayStr ? 'primary' : 'secondary'}
            onClick={() => setSelectedDate(todayStr)}
          >
            Hoy
          </CozyButton>
          <CozyButton
            size="sm"
            variant="secondary"
            onClick={() =>
              setSelectedDate(format(addDays(parseISO(selectedDate), 1), 'yyyy-MM-dd'))
            }
            aria-label="Día siguiente"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </CozyButton>
          <label className="inline-flex items-center gap-1.5 rounded-full border-2 border-cozy-border bg-cozy-cream px-3 py-1 text-xs font-bold text-cozy-cocoa shadow-cozy-sm">
            <CalendarDays className="h-3.5 w-3.5" />
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => e.target.value && setSelectedDate(e.target.value)}
              className="bg-transparent outline-none cursor-pointer"
            />
          </label>
        </div>
      </div>

      {/* Progreso diario */}
      <CozyCard className="p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-cozy-border/40 bg-cozy-butter/70 text-cozy-cocoa">
              <Sun className="h-4 w-4" />
            </span>
            <div>
              <h1 className="font-pixel text-base sm:text-lg text-cozy-cocoa leading-tight">
                Mi Día
              </h1>
              <p className="text-xs font-bold text-cozy-cocoa-light">{dayHeading}</p>
            </div>
          </div>
          <div className="text-right">
            <span className="font-pixel text-lg text-cozy-cocoa">{progress}%</span>
            <p className="text-[11px] font-bold text-cozy-cocoa-light">
              {completedCount} de {totalCount} completadas
            </p>
          </div>
        </div>
        <div className="h-3 w-full overflow-hidden rounded-full border border-cozy-border/40 bg-cozy-paper">
          <div
            className="h-full rounded-full bg-cozy-sage-dark transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </CozyCard>

      {/* Ventana principal de tareas */}
      <CozyWindow
        title="Lista de Tareas"
        headerTone="butter"
        icon={<Sun className="h-4 w-4" />}
        headerRight={
          <div className="flex items-center gap-1 mr-1">
            {[
              { id: 'all', label: 'Todas' },
              { id: 'pending', label: 'Pendientes' },
              { id: 'completed', label: 'Hechas' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setFilter(item.id)}
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold transition-colors cursor-pointer ${
                  filter === item.id
                    ? 'bg-cozy-cream border border-cozy-border text-cozy-cocoa'
                    : 'text-cozy-cocoa/75 hover:bg-cozy-cream/50'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        }
      >
        {/* Formulario añadir tarea */}
        <form
          onSubmit={handleAdd}
          className="mb-4 rounded-2xl border-2 border-cozy-border/35 bg-white/85 p-3 space-y-2.5"
        >
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="¿Qué te gustaría hacer hoy?"
              className="flex-1 rounded-xl border border-cozy-border/40 bg-cozy-cream/60 px-3 py-2 text-sm font-semibold text-cozy-cocoa outline-none focus:border-cozy-border"
            />
            <CozyButton
              type="submit"
              variant="primary"
              size="md"
              icon={<Plus className="h-4 w-4" />}
            >
              Añadir
            </CozyButton>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs">
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-cozy-cocoa-light">Prioridad:</span>
              {TASK_PRIORITIES.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPriority(p.id)}
                  className={`rounded-full px-2.5 py-0.5 font-bold border cursor-pointer transition-colors ${
                    priority === p.id
                      ? 'border-cozy-border bg-cozy-sage text-cozy-cocoa'
                      : 'border-cozy-border/30 bg-cozy-cream text-cozy-cocoa-light hover:bg-cozy-paper'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5">
              <span className="font-bold text-cozy-cocoa-light">Categoría:</span>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="rounded-full border border-cozy-border/40 bg-cozy-cream px-2.5 py-0.5 font-bold text-cozy-cocoa outline-none cursor-pointer"
              >
                {TASK_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.id}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </form>

        {/* Listado */}
        {filteredTasks.length === 0 ? (
          <div className="flex flex-col items-center text-center py-8">
            <img
              src={guineaPigsEmpty}
              alt="Dos cobayas descansando"
              className="h-32 w-32 rounded-2xl object-cover mix-blend-multiply mb-2"
            />
            <p className="text-sm font-extrabold text-cozy-cocoa">
              {totalCount === 0
                ? 'Todavía no hay tareas para este día'
                : 'No hay tareas en este filtro'}
            </p>
            <p className="text-xs font-semibold text-cozy-cocoa-light mt-1">
              Añade una arriba y ve avanzando a tu ritmo ♡
            </p>
          </div>
        ) : (
          <ul className="space-y-2">
            {filteredTasks.map((task, idx) => {
              const priorityMeta = getPriorityMeta(task.priority)
              const isEditing = editingId === task.id

              return (
                <li
                  key={task.id}
                  className={`flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-2xl border-2 px-3 py-2.5 transition-all ${
                    task.completed
                      ? 'border-cozy-border/20 bg-cozy-paper/60'
                      : 'border-cozy-border/35 bg-white/90 hover:border-cozy-border/70'
                  }`}
                >
                  <div className="flex items-start sm:items-center gap-2.5 min-w-0 flex-1">
                    <button
                      type="button"
                      onClick={() => toggleTask(task)}
                      aria-label={task.completed ? 'Marcar como pendiente' : 'Completar tarea'}
                      className={`mt-0.5 sm:mt-0 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 transition-colors cursor-pointer ${
                        task.completed
                          ? 'border-cozy-border bg-cozy-sage text-cozy-cocoa'
                          : 'border-cozy-border/60 bg-cozy-cream hover:bg-cozy-sage-soft'
                      }`}
                    >
                      {task.completed && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                    </button>

                    <div className="min-w-0 flex-1">
                      {isEditing ? (
                        <form
                          onSubmit={(e) => {
                            e.preventDefault()
                            saveEdit(task.id)
                          }}
                          className="flex items-center gap-1.5"
                        >
                          <input
                            type="text"
                            value={editDraft}
                            onChange={(e) => setEditDraft(e.target.value)}
                            autoFocus
                            className="w-full rounded-lg border border-cozy-border bg-cozy-cream px-2 py-0.5 text-sm font-bold text-cozy-cocoa outline-none"
                          />
                          <button
                            type="submit"
                            className="rounded-lg border border-cozy-border bg-cozy-sage px-2 py-0.5 text-xs font-bold cursor-pointer"
                          >
                            OK
                          </button>
                        </form>
                      ) : (
                        <p
                          className={`text-sm font-extrabold wrap-break-word ${
                            task.completed
                              ? 'line-through text-cozy-cocoa-light/70'
                              : 'text-cozy-cocoa'
                          }`}
                        >
                          {task.title}
                        </p>
                      )}

                      <div className="mt-1 flex flex-wrap items-center gap-1.5">
                        <CozyBadge tone={getCategoryTone(task.category)} className="text-[10px]">
                          {task.category}
                        </CozyBadge>
                        <CozyBadge tone={priorityMeta.tone} className="text-[10px]">
                          Prioridad {priorityMeta.label}
                        </CozyBadge>
                      </div>
                    </div>
                  </div>

                  {/* Acciones */}
                  <div className="flex items-center justify-end gap-1 shrink-0">
                    {filter === 'all' && (
                      <>
                        <button
                          type="button"
                          onClick={() => reorderTask(task.id, 'up')}
                          disabled={idx === 0}
                          title="Subir"
                          aria-label="Subir"
                          className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-cozy-border/30 bg-cozy-cream text-cozy-cocoa hover:bg-white disabled:opacity-30 cursor-pointer"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => reorderTask(task.id, 'down')}
                          disabled={idx === filteredTasks.length - 1}
                          title="Bajar"
                          aria-label="Bajar"
                          className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-cozy-border/30 bg-cozy-cream text-cozy-cocoa hover:bg-white disabled:opacity-30 cursor-pointer"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                      </>
                    )}
                    <button
                      type="button"
                      onClick={() => moveToNextDay(task)}
                      title="Mover al día siguiente"
                      aria-label="Mover al día siguiente"
                      className="inline-flex h-7 items-center gap-1 rounded-full border border-cozy-border/30 bg-cozy-cream px-2 text-[11px] font-bold text-cozy-cocoa hover:bg-white cursor-pointer"
                    >
                      <ArrowRight className="h-3 w-3" />
                      <span className="hidden sm:inline">Mañana</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => startEdit(task)}
                      title="Editar"
                      aria-label="Editar"
                      className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-cozy-border/30 bg-cozy-cream text-cozy-cocoa hover:bg-white cursor-pointer"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteTask(task.id)}
                      title="Eliminar"
                      aria-label="Eliminar"
                      className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-cozy-border/30 bg-cozy-cream text-[#8b3232] hover:bg-white cursor-pointer"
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
  )
}
