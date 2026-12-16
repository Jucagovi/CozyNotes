-- Fase 12: Tabla study_sessions (Espacio de Estudio / Enfoque) con RLS
-- Copia y pega este script en el SQL Editor de tu proyecto Supabase y pulsa "Run".

create table if not exists public.study_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  topic text not null default 'Sesión de enfoque',
  duration_minutes integer not null check (duration_minutes > 0),
  session_date date not null default current_date,
  completed_at timestamptz not null default now()
);

create index if not exists study_sessions_user_date_idx
  on public.study_sessions(user_id, session_date desc);

alter table public.study_sessions enable row level security;

create policy "Usuarios ven sus propias study_sessions"
  on public.study_sessions for select
  using (auth.uid() = user_id);

create policy "Usuarios crean sus propias study_sessions"
  on public.study_sessions for insert
  with check (auth.uid() = user_id);

create policy "Usuarios borran sus propias study_sessions"
  on public.study_sessions for delete
  using (auth.uid() = user_id);
