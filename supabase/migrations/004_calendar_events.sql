-- Fase 6: Tabla calendar_events (Mi Calendario) con Row Level Security (RLS)
-- Copia y pega este script en el SQL Editor de tu proyecto Supabase y pulsa "Run".

create table if not exists public.calendar_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  event_date date not null,
  event_time text not null default '',
  tone text not null default 'pink',
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists calendar_events_user_date_idx
  on public.calendar_events(user_id, event_date);

alter table public.calendar_events enable row level security;

create policy "Usuarios ven sus propios calendar_events"
  on public.calendar_events for select
  using (auth.uid() = user_id);

create policy "Usuarios crean sus propios calendar_events"
  on public.calendar_events for insert
  with check (auth.uid() = user_id);

create policy "Usuarios editan sus propios calendar_events"
  on public.calendar_events for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Usuarios borran sus propios calendar_events"
  on public.calendar_events for delete
  using (auth.uid() = user_id);
