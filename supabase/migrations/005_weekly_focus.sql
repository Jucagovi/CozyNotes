-- Fase 7: Tabla weekly_notes (Foco y notas semanales para Mi Semana) con RLS
-- Copia y pega este script en el SQL Editor de tu proyecto Supabase y pulsa "Run".

create table if not exists public.weekly_notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  week_start date not null,
  focus text not null default '',
  notes text not null default '',
  updated_at timestamptz not null default now(),
  unique (user_id, week_start)
);

create index if not exists weekly_notes_user_week_idx
  on public.weekly_notes(user_id, week_start);

alter table public.weekly_notes enable row level security;

create policy "Usuarios ven sus propias weekly_notes"
  on public.weekly_notes for select
  using (auth.uid() = user_id);

create policy "Usuarios crean sus propias weekly_notes"
  on public.weekly_notes for insert
  with check (auth.uid() = user_id);

create policy "Usuarios editan sus propias weekly_notes"
  on public.weekly_notes for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Usuarios borran sus propias weekly_notes"
  on public.weekly_notes for delete
  using (auth.uid() = user_id);
