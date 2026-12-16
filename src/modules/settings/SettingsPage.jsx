import { useState } from 'react'
import {
  ArrowLeft,
  Download,
  Heart,
  LayoutGrid,
  LogOut,
  Palette,
  Plus,
  Settings,
  Trash2,
  Upload,
  User,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { CozyBadge, CozyButton, CozyWindow } from '@/components/ui'
import { useAuth } from '@/context/AuthContext'
import {
  CORE_WIDGET_LABELS,
  exportAllCozyNotesData,
  importAllCozyNotesData,
  MODULE_WIDGET_LABELS,
  useUserSettings,
} from './useUserSettings'

export function SettingsPage() {
  const navigate = useNavigate()
  const { displayName, isDemoMode, isSupabaseReady, signOut } = useAuth()
  const {
    settings,
    updateSettings,
    toggleWidget,
    resetWidgetsToDefault,
    showAllWidgets,
    addCustomQuote,
    removeCustomQuote,
  } = useUserSettings()

  const [quoteDraft, setQuoteDraft] = useState('')
  const [backupMessage, setBackupMessage] = useState(null)

  const handleAddQuote = (e) => {
    e.preventDefault()
    if (!quoteDraft.trim()) return
    addCustomQuote(quoteDraft)
    setQuoteDraft('')
  }

  const handleImportFile = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      const result = importAllCozyNotesData(String(reader.result || ''))
      if (result.error) {
        setBackupMessage({ type: 'error', text: result.error })
      } else {
        setBackupMessage({
          type: 'success',
          text: 'Copia de seguridad importada correctamente. Todos tus datos están restaurados ♡',
        })
      }
    }
    reader.readAsText(file)
    e.target.value = ''
  }

  return (
    <div className="mx-auto max-w-4xl space-y-4">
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
          <CozyBadge tone={isSupabaseReady && !isDemoMode ? 'sage' : 'butter'}>
            {isSupabaseReady && !isDemoMode ? 'Conectado a Supabase' : 'Modo local activo'}
          </CozyBadge>
          <CozyButton
            size="sm"
            variant="secondary"
            icon={<Palette className="h-3.5 w-3.5" />}
            onClick={() => navigate('/styleguide')}
          >
            Ver Styleguide
          </CozyButton>
        </div>
      </div>

      {/* Personalización */}
      <CozyWindow
        title="Perfil y Personalización"
        headerTone="cream"
        icon={<User className="h-4 w-4" />}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="block text-xs font-extrabold text-cozy-cocoa">
            Nombre para el saludo del reloj
            <input
              type="text"
              value={settings.display_name}
              onChange={(e) => updateSettings({ display_name: e.target.value })}
              placeholder={displayName}
              className="mt-1 w-full rounded-xl border border-cozy-border/40 bg-white/90 px-3 py-2 text-sm font-bold text-cozy-cocoa outline-none focus:border-cozy-border"
            />
          </label>

          <label className="block text-xs font-extrabold text-cozy-cocoa">
            Subtítulo de la cabecera
            <input
              type="text"
              value={settings.planner_subtitle}
              onChange={(e) => updateSettings({ planner_subtitle: e.target.value })}
              placeholder="Un pequeño avance cada día ♡"
              className="mt-1 w-full rounded-xl border border-cozy-border/40 bg-white/90 px-3 py-2 text-sm font-semibold text-cozy-cocoa outline-none focus:border-cozy-border"
            />
          </label>
        </div>
      </CozyWindow>

      {/* Frases motivacionales personalizadas */}
      <CozyWindow
        title="Tus Frases Motivacionales"
        headerTone="pink"
        icon={<Heart className="h-4 w-4" />}
      >
        <form onSubmit={handleAddQuote} className="flex flex-col sm:flex-row gap-2 mb-3">
          <input
            type="text"
            value={quoteDraft}
            onChange={(e) => setQuoteDraft(e.target.value)}
            placeholder="Añade una frase bonita que aparecerá en tu Home..."
            className="flex-1 rounded-xl border border-cozy-border/40 bg-white/90 px-3 py-2 text-sm font-semibold text-cozy-cocoa outline-none focus:border-cozy-border"
          />
          <CozyButton
            type="submit"
            size="md"
            variant="primary"
            icon={<Plus className="h-4 w-4" />}
          >
            Añadir frase
          </CozyButton>
        </form>

        {(settings.custom_quotes || []).length === 0 ? (
          <p className="text-xs font-semibold text-cozy-cocoa-light">
            Actualmente se muestran las frases cozy por defecto. Puedes añadir las tuyas propias
            arriba ♡
          </p>
        ) : (
          <ul className="space-y-1.5">
            {settings.custom_quotes.map((quote, idx) => (
              <li
                key={`${idx}-${quote}`}
                className="flex items-center justify-between gap-2 rounded-xl border border-cozy-border/25 bg-white/85 px-3 py-2"
              >
                <span className="font-hand text-xl text-cozy-cocoa">“{quote}”</span>
                <button
                  type="button"
                  onClick={() => removeCustomQuote(idx)}
                  aria-label="Eliminar frase"
                  className="text-cozy-cocoa-light hover:text-[#8b3232] cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </CozyWindow>

      {/* Visibilidad de widgets del Home */}
      <CozyWindow
        title="Widgets Visibles en el Home"
        headerTone="sage"
        icon={<LayoutGrid className="h-4 w-4" />}
        headerRight={
          <div className="flex items-center gap-1.5 mr-1">
            <button
              type="button"
              onClick={resetWidgetsToDefault}
              className="rounded-full border border-cozy-border/40 bg-cozy-cream px-2 py-0.5 text-[10px] font-extrabold text-cozy-cocoa hover:bg-white cursor-pointer"
            >
              Por defecto
            </button>
            <button
              type="button"
              onClick={showAllWidgets}
              className="rounded-full border border-cozy-border/40 bg-cozy-butter px-2 py-0.5 text-[10px] font-extrabold text-cozy-cocoa hover:bg-cozy-butter/80 cursor-pointer"
            >
              Mostrar todos
            </button>
          </div>
        }
      >
        <div className="space-y-4">
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-cozy-cocoa-light mb-2">
              Widgets principales y accesos
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {CORE_WIDGET_LABELS.map((w) => {
                const enabled = Boolean(settings.visible_widgets[w.id])
                return (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => toggleWidget(w.id)}
                    className={`flex items-center justify-between gap-2 rounded-xl border-2 px-3 py-2 text-xs font-extrabold transition-colors cursor-pointer ${
                      enabled
                        ? 'border-cozy-border bg-cozy-sage-soft text-cozy-cocoa'
                        : 'border-cozy-border/25 bg-white/75 text-cozy-cocoa-light'
                    }`}
                  >
                    <span className="truncate">{w.label}</span>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] ${
                        enabled
                          ? 'bg-cozy-sage border border-cozy-border text-cozy-cocoa'
                          : 'bg-cozy-paper text-cozy-cocoa-light'
                      }`}
                    >
                      {enabled ? 'Visible' : 'Oculto'}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>

          <div className="border-t border-cozy-border/15 pt-3">
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-cozy-cocoa-light mb-2">
              Ventanas de módulos fijables en el Home
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {MODULE_WIDGET_LABELS.map((w) => {
                const enabled = Boolean(settings.visible_widgets[w.id])
                return (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => toggleWidget(w.id)}
                    className={`flex items-center justify-between gap-2 rounded-xl border-2 px-3 py-2 text-xs font-extrabold transition-colors cursor-pointer ${
                      enabled
                        ? 'border-cozy-border bg-cozy-pink-soft text-cozy-cocoa'
                        : 'border-cozy-border/25 bg-white/75 text-cozy-cocoa-light'
                    }`}
                  >
                    <span className="truncate">{w.label}</span>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] ${
                        enabled
                          ? 'bg-cozy-pink border border-cozy-border text-cozy-cocoa'
                          : 'bg-cozy-paper text-cozy-cocoa-light'
                      }`}
                    >
                      {enabled ? 'Fijado' : 'Oculto'}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      </CozyWindow>

      {/* Copia de seguridad JSON y Cuenta */}
      <CozyWindow
        title="Copia de Seguridad y Cuenta"
        headerTone="butter"
        icon={<Settings className="h-4 w-4" />}
      >
        <div className="space-y-3">
          <p className="text-xs font-semibold text-cozy-cocoa-light">
            Puedes descargar todos tus datos (tareas, hábitos, calendario, diario, finanzas,
            recuerdos, libros...) en un único fichero <code>.json</code> o restaurar una copia
            anterior.
          </p>

          <div className="flex flex-wrap items-center gap-2">
            <CozyButton
              variant="primary"
              size="sm"
              icon={<Download className="h-3.5 w-3.5" />}
              onClick={() => {
                exportAllCozyNotesData()
                setBackupMessage({
                  type: 'success',
                  text: 'Copia de seguridad descargada en formato JSON.',
                })
              }}
            >
              Exportar copia JSON
            </CozyButton>

            <label className="inline-flex items-center gap-1.5 rounded-full border-2 border-cozy-border bg-cozy-cream px-3 py-1 text-xs font-bold text-cozy-cocoa shadow-cozy-sm hover:bg-cozy-paper cursor-pointer">
              <Upload className="h-3.5 w-3.5" />
              <span>Importar copia JSON</span>
              <input
                type="file"
                accept="application/json,.json"
                onChange={handleImportFile}
                className="hidden"
              />
            </label>

            <CozyButton
              variant="pink"
              size="sm"
              icon={<LogOut className="h-3.5 w-3.5" />}
              onClick={() => void signOut()}
            >
              Cerrar sesión
            </CozyButton>
          </div>

          {backupMessage && (
            <div
              className={`rounded-xl border px-3 py-2 text-xs font-bold ${
                backupMessage.type === 'error'
                  ? 'border-[#d47a7a] bg-cozy-pink-soft text-[#8b3232]'
                  : 'border-cozy-sage-dark bg-cozy-sage-soft text-cozy-forest'
              }`}
            >
              {backupMessage.text}
            </div>
          )}
        </div>
      </CozyWindow>
    </div>
  )
}
