# CozyNotes 🐹🐹♡

**CozyNotes** es un planificador personal todo-en-uno con estética *cozy* (escritorio ilustrado con **dos cobayas**, ventanitas retro en tonos pastel y diseño cálido), creado como **PWA (Progressive Web App)** para usarse como aplicación de escritorio en **Windows 10/11** y como app móvil en **Android (Google Pixel)**.

---

## Características principales

- **Estética *Cozy* personalizada**: fondo ilustrado de escritorio con dos cobayas, reloj monitor retro CRT, tipografías cálidas (*Silkscreen*, *Nunito* y *Caveat*) y componentes reutilizables (`CozyWindow`, `CozyModal`, `CozyButton`, `CozyBadge`, `CozyCard`).
- **Home Dashboard 100% personalizable**: muestra u oculta cualquier widget (incluyendo la cuadrícula de accesos) y fija ventanas interactivas de cualquiera de los 16 módulos en la pantalla principal.
- **16 módulos completos + widgets rápidos**:
  1. **Mi Calendario** — Vista mensual sincronizada con eventos y tareas.
  2. **Mi Día** — Tareas diarias, prioridades, categorías, barra de progreso y mover a mañana.
  3. **Mi Semana** — Tablero de 7 días con foco semanal, arrastrar/soltar y flechas móviles.
  4. **Objetivos** — Metas anuales con hitos y progreso automático.
  5. **Hábitos** — Rachas, récords, tira de 7 días y calendario mensual por hábito.
  6. **Mis Finanzas** — Ingresos, gastos, balance mensual en `€` y presupuestos suaves.
  7. **Bienestar** — Vasos de agua interactivos, sueño, ánimo, energía, autocuidado y tendencias de 7 días.
  8. **Mi Diario** — Libreta de papel pautado con estados de ánimo, etiquetas `#tag` y buscador.
  9. **Estudio** — Temporizador Pomodoro *cozy* con sonido opcional, checklist e historial.
  10. **Recuerdos** — Galería estilo *Polaroid* con compresión ligera de fotos.
  11. **Retos** — Retos de 7, 14, 21, 30 días o personalizados con cuadrícula diaria.
  12. **Deseos** — Lista de deseos con precios orientativos, prioridades y enlaces externos.
  13. **Lecturas** — Estantería con progreso por páginas, estrellas y reseñas.
  14. **Comidas** — Menú semanal + lista de la compra interactiva integrada.
  15. **Mi Año** — Resumen automático anual + palabra del año y reflexiones.
  16. **Ajustes** — Personalización, frases propias, visibilidad de widgets y copia de seguridad **JSON** (exportar/importar).
  - Además en el Home: **Notas Rápidas** fijables y **Cuenta Atrás** de eventos especiales.
- **Instalable como PWA + soporte offline**: iconos `192×192`, `512×512` y `180×180`, caché de recursos y aviso de estado *offline*.

---

## Stack Tecnológico

- **Build & Dev**: [Vite](https://vite.dev/)
- **Frontend**: [React](https://react.dev/) + **JavaScript (ES6+ / JSX)** + `react-router-dom` (`HashRouter` + `React.lazy`)
- **Estilos**: [Tailwind CSS v4](https://tailwindcss.com/) + `lucide-react` + `date-fns`
- **PWA**: `vite-plugin-pwa` (Workbox)
- **Backend (opcional / preparado)**: [Supabase](https://supabase.com/) (PostgreSQL + Auth + Storage + 17 migraciones SQL con RLS en `supabase/migrations/`)
- **Despliegue**: **GitHub Pages** automatizado mediante **GitHub Actions** (`.github/workflows/deploy.yml`)

---

## Desarrollo en local

Requisitos: **Node.js 20+** y **npm**.

```bash
# 1. Instalar dependencias
npm install

# 2. (Opcional) Configurar variables de entorno para Supabase
cp .env.example .env.local

# 3. Arrancar servidor de desarrollo
npm run dev

# 4. Compilar para producción (genera dist/ con la PWA)
npm run build

# 5. Previsualizar build de producción
npm run preview
```

> Si no configuras `.env.local`, CozyNotes permite entrar en **modo vista previa local** y guarda todos los datos en el navegador (con exportación e importación completa en JSON desde *Ajustes*).

---

## Estructura del proyecto

```text
CozyNotes/
├── .github/workflows/deploy.yml  # Despliegue automático a GitHub Pages
├── docs/                         # Documentación técnica, fases y manual de usuario
├── public/                       # Iconos PWA (192px, 512px, apple-touch-icon)
├── src/
│   ├── assets/                   # Ilustraciones cozy con las dos cobayas
│   ├── components/               # UI base (CozyWindow, CozyModal...), Layout y Widgets
│   ├── context/                  # AuthContext (Supabase + modo local)
│   ├── lib/                      # Cliente Supabase y registro de los 16 módulos
│   ├── modules/                  # Un directorio por cada módulo del planner
│   ├── App.jsx
│   └── main.jsx
├── supabase/migrations/          # 17 scripts SQL ordenados con políticas RLS
└── vite.config.js                # Configuración Vite + Tailwind + PWA
```

---

## Documentación adicional

- [Stack Tecnológico](docs/01-stack-tecnologico.md)
- [Fases de Implementación](docs/02-fases-implementacion.md)
- [Guía de Despliegue en GitHub Pages y Supabase](docs/03-guia-despliegue-y-supabase.md)
- [Manual de Usuario](docs/04-manual-usuario.md)
