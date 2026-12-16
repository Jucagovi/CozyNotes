import { ArrowLeft, Sparkles } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import guineaPigsEmpty from '@/assets/guinea-pigs-empty.jpg'
import { CozyBadge, CozyButton, CozyWindow } from '@/components/ui'

export function ModulePlaceholder({ module }) {
  const navigate = useNavigate()
  const Icon = module.icon

  return (
    <div className="mx-auto max-w-2xl pt-4">
      <div className="mb-4">
        <CozyButton
          size="sm"
          variant="secondary"
          icon={<ArrowLeft className="h-3.5 w-3.5" />}
          onClick={() => navigate('/')}
        >
          Volver al Home
        </CozyButton>
      </div>

      <CozyWindow
        title={module.label}
        headerTone={module.tone}
        icon={<Icon className="h-4 w-4" />}
        headerRight={<CozyBadge tone="cream">Fase {module.phase}</CozyBadge>}
      >
        <div className="flex flex-col items-center text-center py-6 px-4">
          <img
            src={guineaPigsEmpty}
            alt="Dos cobayas esperando este módulo"
            className="h-36 w-36 rounded-2xl object-cover mix-blend-multiply mb-3"
          />
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-cozy-cocoa-light mb-2">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Módulo planificado para la Fase {module.phase}</span>
          </div>
          <h1 className="font-pixel text-xl text-cozy-cocoa mb-2">{module.label}</h1>
          <p className="text-sm text-cozy-cocoa-light max-w-md leading-relaxed mb-5">
            {module.description} Nuestras dos cobayas lo están preparando con mucho mimo para
            cuando lleguemos a su fase.
          </p>
          <CozyButton variant="primary" onClick={() => navigate('/')}>
            Ir al Home Dashboard
          </CozyButton>
        </div>
      </CozyWindow>
    </div>
  )
}
