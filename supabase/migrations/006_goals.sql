-- Fase 8: Tablas goals y goal_milestones (Objetivos del Año) con RLS
-- Copia y pega este script en el SQL Editor de tu proyecto Supabase y pulsa "Run".

create table if not exists public.goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  category text not null default 'Personal',
  goal_year integer not null default extract(year from current_date)::integer,
  target_date date,
  tone text not null default 'butter',
  completed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists goals_user_year_idx on public.goals(user_id, goal_year);

alter table public.goals enable row level security;

create policy "Usuarios ven sus propios goals"
  on public.goals for select
  using (auth.uid() = user_id);

create policy "Usuarios crean sus propios goals"
  on public.goals for insert
  with check (auth.uid() = user_id);

create policy "Usuarios editan sus propios goals"
  on public.goals for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Usuarios borran sus propios goals"
  on public.goals for delete
  using (auth.uid() = user_id);

-- ---------------------------------------------------------------------------

create table if not exists public.goal_milestones (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  goal_id uuid not null references public.goals(id) on delete cascade,
  title text not null,
  completed boolean not null default false,
  position integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists goal_milestones_goal_id_idx on public.goal_milestones(goal_id);

alter table public.goal_milestones enable row level security;

create policy "Usuarios ven sus propios goal_milestones"
  on public.goal_milestones for select
  using (auth.uid() = user_id);

create policy "Usuarios crean sus propios goal_milestones"
  on public.goal_milestones for insert
  with check (auth.uid() = user_id);

create policy "Usuarios editan sus propios goal_milestones"
  on public.goal_milestones for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Usuarios borran sus propios goal_milestones"
  on public.goal_milestones for delete
  using (auth.uid() = user_id);
