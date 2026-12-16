-- Fase 4: Tabla tasks (Mi Día / Planificación diaria) con Row Level Security (RLS)
-- Copia y pega este script en el SQL Editor de tu proyecto Supabase y pulsa "Run".

create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  due_date date not null default current_date,
  completed boolean not null default false,
  priority text not null default 'media' check (priority in ('baja', 'media', 'alta')),
  category text not null default 'Personal',
  position integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists tasks_user_due_date_idx on public.tasks(user_id, due_date);

alter table public.tasks enable row level security;

create policy "Usuarios ven sus propias tasks"
  on public.tasks for select
  using (auth.uid() = user_id);

create policy "Usuarios crean sus propias tasks"
  on public.tasks for insert
  with check (auth.uid() = user_id);

create policy "Usuarios editan sus propias tasks"
  on public.tasks for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Usuarios borran sus propias tasks"
  on public.tasks for delete
  using (auth.uid() = user_id);
