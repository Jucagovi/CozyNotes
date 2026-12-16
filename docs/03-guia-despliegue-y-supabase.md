# Guía de Despliegue (GitHub Pages), Instalación PWA y Conexión con Supabase

Esta guía explica cómo publicar **CozyNotes** gratis en **GitHub Pages**, instalarlo como aplicación en **Windows 10/11** y **Android (Google Pixel)**, y cómo conectar **Supabase** cuando quieras activar la sincronización en la nube entre dispositivos.

---

## 1. Publicar en GitHub Pages (gratis y con HTTPS automático)

El workflow de despliegue ya está creado en `.github/workflows/deploy.yml`.

### Pasos
1. **Crea un repositorio nuevo en GitHub** (por ejemplo `CozyNotes`).
2. **Inicializa Git y sube el proyecto** desde la carpeta `CozyNotes`:
   ```bash
   git init
   git branch -M main
   git add .
   git commit -m "CozyNotes v1.0 - 16 modulos y PWA"
   git remote add origin https://github.com/TU_USUARIO/CozyNotes.git
   git push -u origin main
   ```
3. **Activa GitHub Pages**:
   - Entra en tu repositorio en GitHub → **Settings** → **Pages**.
   - En **Build and deployment → Source**, elige **GitHub Actions**.
4. En menos de 1 minuto, el workflow `Deploy CozyNotes to GitHub Pages` compilará y publicará tu app en:
   ```text
   https://TU_USUARIO.github.io/CozyNotes/
   ```
   *(Cada vez que hagas `git push` a `main`, se actualizará automáticamente).*

---

## 2. Instalar CozyNotes como aplicación (PWA)

### En Windows 10 / 11 (Microsoft Edge o Google Chrome)
1. Abre la URL `https://TU_USUARIO.github.io/CozyNotes/` en Edge o Chrome.
2. Pulsa el aviso **"Instalar CozyNotes como app"** que aparece arriba (o el icono de instalación en el extremo derecho de la barra de direcciones).
3. Acepta fijarlo a la barra de tareas o al escritorio.
4. A partir de ese momento se abrirá en su propia ventana de escritorio (sin pestañas ni barra de navegador) con el icono de las dos cobayas.

### En Android (Google Pixel con Chrome)
1. Abre la URL en Chrome en el Pixel.
2. Toca **"Instalar CozyNotes como app"** (o el menú `⋮` → **Añadir a pantalla de inicio / Instalar aplicación**).
3. Aparecerá como una app más con el icono de las dos cobayas y se abrirá a pantalla completa.

---

## 3. Cómo conectar Supabase cuando quieras sincronización en la nube

Todas las tablas y sus políticas de seguridad (**Row Level Security**) ya están escritas y ordenadas en `supabase/migrations/`:

1. Crea un proyecto gratuito en [supabase.com](https://supabase.com).
2. Abre el **SQL Editor** en Supabase y ejecuta en orden los ficheros `001` a `017` de `supabase/migrations/`:
   - `001_quick_notes_and_countdowns.sql`
   - `002_tasks.sql`
   - `003_habits.sql`
   - `004_calendar_events.sql`
   - `005_weekly_focus.sql`
   - `006_goals.sql`
   - `007_journal.sql`
   - `008_wellness.sql`
   - `009_finances.sql`
   - `010_study_sessions.sql`
   - `011_books.sql`
   - `012_meal_planner.sql`
   - `013_memories.sql` *(incluye también el bucket privado de fotos en Storage)*
   - `014_challenges.sql`
   - `015_wishlist.sql`
   - `016_year_reviews.sql`
   - `017_user_settings.sql`
3. Copia tu **Project URL** y tu **anon public key** (en *Settings → API*):
   - **En local**: crea `.env.local` (copiando `.env.example`) con `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`.
   - **En GitHub Pages**: ve a tu repositorio → **Settings → Secrets and variables → Actions** y crea los dos secrets `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`.
4. Crea el usuario de tu pareja en **Authentication → Users → Add user** (y opcionalmente desactiva el registro público para que solo ella pueda entrar).

*(Mientras no conectes Supabase, CozyNotes funciona al 100% en modo local y puedes transferir datos entre PC y Pixel en cualquier momento usando **Ajustes → Exportar / Importar copia JSON**).*
