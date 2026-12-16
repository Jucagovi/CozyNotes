-- Fase 19: Tabla user_settings (Ajustes y personalización) con RLS
-- Copia y pega este script en el SQL Editor de tu proyecto Supabase y pulsa "Run".

create table if not exists public.user_settings (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '',
  planner_subtitle text not null default 'Un pequeño avance cada día ♡',
  custom_quotes text[] not null default '{}',
  visible_widgets jsonb not null default '{
    "calendar": true,
    "countdown": true,
    "clock": true,
    "quote": true,
    "tasks": true,
    "habits": true,
    "goals": true,
    "quickNotes": true,
    "appLauncher": true,
    "myWeek": false,
    "myJournal": false,
    "wellness": false,
    "myFinances": false,
    "studySpace": false,
    "readingNook": false,
    "mealPlanner": false,
    "memories": false,
    "challenges": false,
    "wishlist": false,
    "yearInReview": false,
    "settingsWidget": false
  }'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.user_settings enable row level security;

create policy "Usuarios ven sus propios user_settings"
  on public.user_settings for select
  using (auth.uid() = user_id);

create policy "Usuarios crean sus propios user_settings"
  on public.user_settings for insert
  with check (auth.uid() = user_id);

create policy "Usuarios editan sus propios user_settings"
  on public.user_settings for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
