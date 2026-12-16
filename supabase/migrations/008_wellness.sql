-- Fase 10: Tabla wellness_logs (Bienestar diario) con Row Level Security (RLS)
-- Copia y pega este script en el SQL Editor de tu proyecto Supabase y pulsa "Run".

create table if not exists public.wellness_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  log_date date not null default current_date,
  water_glasses integer not null default 0 check (water_glasses >= 0),
  sleep_hours numeric(3,1) not null default 7.5 check (sleep_hours >= 0 and sleep_hours <= 24),
  mood text not null default 'tranquila',
  energy integer not null default 3 check (energy >= 1 and energy <= 5),
  selfcare_items text[] not null default '{}',
  notes text not null default '',
  updated_at timestamptz not null default now(),
  unique (user_id, log_date)
);

create index if not exists wellness_logs_user_date_idx
  on public.wellness_logs(user_id, log_date desc);

alter table public.wellness_logs enable row level security;

create policy "Usuarios ven sus propios wellness_logs"
  on public.wellness_logs for select
  using (auth.uid() = user_id);

create policy "Usuarios crean sus propios wellness_logs"
  on public.wellness_logs for insert
  with check (auth.uid() = user_id);

create policy "Usuarios editan sus propios wellness_logs"
  on public.wellness_logs for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Usuarios borran sus propios wellness_logs"
  on public.wellness_logs for delete
  using (auth.uid() = user_id);
