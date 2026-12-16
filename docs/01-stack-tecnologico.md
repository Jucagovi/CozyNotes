# Stack Tecnológico — CozyNotes

Este documento define la arquitectura y las tecnologías elegidas para desarrollar **CozyNotes**, una aplicación de planificación personal con estética *cozy* diseñada para usarse cómodamente en **Windows 10/11** (como app de escritorio instalable) y consultarse/editarse desde **Android (Google Pixel)** con sincronización en la nube.

---

## 1. Resumen del Stack

| Capa | Tecnología | Motivo de la elección |
| :--- | :--- | :--- |
| **Empaquetador / Build** | **Vite** | Arranque instantáneo, recarga en caliente (HMR) ultrarrápida y excelente integración con React, JavaScript y PWA. |
| **Interfaz (Frontend)** | **React + JavaScript (ES6+ / JSX)** | Arquitectura basada en componentes reutilizables (widgets, ventanitas retro, módulos independientes) con desarrollo directo y sin capa de tipado. |
| **Estilos y Diseño** | **Tailwind CSS** | Permite definir un sistema de diseño *cozy* a medida (colores pastel cálidos, bordes suaves, tipografías y diseño *responsive* para PC y Pixel) con gran rapidez. |
| **Backend y Base de Datos** | **Supabase** | Base de datos PostgreSQL gestionada, autenticación privada, almacenamiento de imágenes (Storage) y sincronización en tiempo real en capa gratuita. |
| **Instalación Multiplataforma** | **PWA (`vite-plugin-pwa`)** | Permite instalar la web como aplicación nativa tanto en Windows 10/11 (Edge/Chrome) como en Android (Pixel) sin tiendas de apps ni código duplicado. |
| **Despliegue / Hosting** | **GitHub Pages + GitHub Actions** | Hosting gratuito con HTTPS automático directamente desde el repositorio de GitHub y despliegue automatizado en cada `push`. |

---

## 2. Detalle de cada tecnología

### 2.1. Vite + React (con JavaScript ES6+ / JSX)
- **Estructura modular**: Cada sección del planner (*My Day*, *Habit Tracker*, *Reading Nook*, etc.) vivirá en su propio módulo aislado, lo que permite desarrollar, probar y revisar uno por uno sin afectar al resto.
- **Navegación**: `react-router-dom` para alternar entre el *Home Dashboard* y las vistas completas de cada módulo, manteniendo sincronizado el *dock* inferior.
- **Gestión de estado y datos**: Hooks personalizados + caché local ligera (o `@tanstack/react-query`) para que la interfaz responda al instante al marcar tareas o hábitos.

### 2.2. Tailwind CSS (Sistema de diseño *Cozy*)
- **Tokens personalizados**: Paleta cálida inspirada en la ilustración de referencia (verde salvia, crema papel, rosa pastel, marrón chocolate suave y detalles dorados).
- **Responsive Mobile-First / Desktop-First**:
  - **Escritorio (Windows 10/11)**: Dashboard panorámico tipo escritorio con fondo ilustrado (con dos cobayas), ventanas distribuidas en rejilla y *dock* inferior.
  - **Móvil (Google Pixel)**: Vista vertical apilada con tarjetas limpias, botones cómodos para el pulgar y barra inferior fija.
- **Tipografía**: Combinación de una fuente estilo *pixel/retro* suave para el título principal y el reloj, junto con una fuente redondeada y muy legible (como *Nunito* o *Quicksand*) para el contenido diario.

### 2.3. Supabase (Base de Datos, Auth y Storage)
- **PostgreSQL**: Una tabla (o conjunto pequeño de tablas) bien estructurada por cada módulo, con migraciones SQL ordenadas por fase.
- **Supabase Auth**: Acceso privado mediante correo y contraseña (o enlace mágico) para que únicamente tu pareja (o vosotros) pueda acceder a los datos.
- **Row Level Security (RLS)**: Políticas de seguridad activas en todas las tablas para garantizar que solo el usuario autenticado pueda leer y escribir sus propios registros.
- **Supabase Storage**: Buckets privados para almacenar imágenes en módulos como *Memories* (Recuerdos), *Reading Nook* (portadas) o *My Journal*.
- **Sincronización entre Windows y Pixel**: Al guardar cualquier cambio en Supabase, estará disponible al instante en el otro dispositivo.

### 2.4. PWA (`vite-plugin-pwa`)
- **Manifiesto Web (`manifest.webmanifest`)**: Define el nombre (*CozyNotes*), colores de tema, modo `standalone` (sin barra del navegador) e iconos personalizados con temática *cozy* / cobayas.
- **Service Worker (Workbox)**: Cachea los recursos estáticos (CSS, JS, fuentes, ilustración de fondo e iconos) para que la aplicación abra de forma instantánea y ofrezca una experiencia fluida incluso con mala conexión.
- **Instalación**:
  - **Windows 10/11**: Desde Edge o Chrome → *"Instalar aplicación"* (ventana propia e icono en la barra de tareas).
  - **Android (Pixel)**: Desde Chrome → *"Instalar aplicación"* / *"Añadir a la pantalla de inicio"*.

---

## 3. Librerías de apoyo recomendadas

- **`lucide-react`**: Iconos limpios y redondeados que complementan las ilustraciones *cozy* a medida.
- **`date-fns`**: Manejo sencillo y fiable de fechas, calendarios mensuales, vistas semanales y cuentas atrás (con localización en español `es`).
- **Gráficas ligeras** (SVG propio o `recharts`): Para visualizar estadísticas en *My Finances*, *Wellness* y *Year in Review*.

---

## 4. Despliegue y Alojamiento (GitHub Pages)

- **Hosting gratuito con HTTPS**: **GitHub Pages** (incluye certificado HTTPS automático, requisito imprescindible para que funcione la instalación PWA en Windows y Android).
- **Despliegue automatizado**: Workflow de **GitHub Actions** (`.github/workflows/deploy.yml`) que compila el proyecto con Vite (`npm run build`) y publica automáticamente la carpeta `dist/` en GitHub Pages en cada `push` a la rama principal (`main`).
- **Configuración específica de Vite + React + PWA para GitHub Pages**:
  - Configurar `base: '/<nombre-del-repo>/'` (por ejemplo, `'/CozyNotes/'`) en `vite.config.js` y ajustar las rutas `start_url` y `scope` del manifiesto PWA para que las rutas de iconos y recursos funcionen bajo subdirectorio.
  - Usar `HashRouter` de `react-router-dom` (o copia de `index.html` a `404.html`) para evitar errores 404 al recargar rutas internas en GitHub Pages.
- **Variables de entorno**: Las credenciales públicas de Supabase (`VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`) se configurarán en `.env.local` durante el desarrollo y como **Secrets / Variables del repositorio en GitHub Actions** para el build de producción, sin subirse nunca al código fuente.

---

## 5. Estructura de carpetas prevista

```text
CozyNotes/
├── docs/                     # Documentación del proyecto y fases
├── public/                   # Iconos PWA y assets estáticos públicos
├── src/
│   ├── assets/               # Ilustraciones cozy (fondo con cobayas, sprites, iconos)
│   ├── components/           # Componentes UI compartidos (CozyWindow, Dock, Clock, etc.)
│   ├── context/              # AuthContext y configuración global
│   ├── lib/                  # Cliente de Supabase y utilidades de fecha
│   ├── modules/              # Un subdirectorio por cada módulo del planner
│   │   ├── home/
│   │   ├── quick-notes/
│   │   ├── countdown/
│   │   ├── my-day/
│   │   ├── habit-tracker/
│   │   ├── my-calendar/
│   │   ├── my-week/
│   │   ├── goals/
│   │   ├── my-journal/
│   │   ├── wellness/
│   │   ├── my-finances/
│   │   ├── study-space/
│   │   ├── reading-nook/
│   │   ├── meal-planner/
│   │   ├── memories/
│   │   ├── challenges/
│   │   ├── wishlist/
│   │   ├── year-in-review/
│   │   └── settings/
│   ├── App.jsx
│   └── main.jsx
├── supabase/
│   └── migrations/           # Scripts SQL incrementales por fase
└── vite.config.js            # Configuración de Vite + vite-plugin-pwa
```
