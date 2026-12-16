-- Fase 5: Tablas habits y habit_logs (Habit Tracker) con Row Level Security (RLS)
-- Copia y pega este script en el SQL Editor de tu proyecto Supabase y pulsa "Run".

create table if not exists public.habits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  icon text not null default 'droplets',
  tone text not null default 'sage',
  archived boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists habits_user_id_idx on public.habits(user_id);

alter table public.habits enable row level security;

create policy "Usuarios ven sus propios habits"
  on public.habits for select
  using (auth.uid() = user_id);

create policy "Usuarios crean sus propios habits"
  on public.habits for insert
  with check (auth.uid() = user_id);

create policy "Usuarios editan sus propios habits"
  on public.habits for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Usuarios borran sus propios habits"
  on public.habits for delete
  using (auth.uid() = user_id);

-- ---------------------------------------------------------------------------

create table if not exists public.habit_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  habit_id uuid not null references public.habits(id) on delete cascade,
  log_date date not null,
  created_at timestamptz not null default now(),
  unique (habit_id, log_date)
);

create index if not exists habit_logs_user_date_idx on public.habit_logs(user_id, log_date);
create index if not exists habit_logs_habit_id_idx on public.habit_logs(habit_id);

alter table public.habit_logs enable row level security;

create policy "Usuarios ven sus propios habit_logs"
  on public.habit_logs for select
  using (auth.uid() = user_id);

create policy "Usuarios crean sus propios habit_logs"
  on public.habit_logs for insert
  with check (auth.uid() = user_id);

create policy "Usuarios borran sus propios habit_logs"
  on public.habit_logs for delete
  using (auth.uid() = user_id);
