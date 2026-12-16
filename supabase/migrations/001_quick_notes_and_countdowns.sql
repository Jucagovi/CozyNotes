-- Fase 3: Tablas quick_notes y countdowns con Row Level Security (RLS)
-- Copia y pega este script en el SQL Editor de tu proyecto Supabase y pulsa "Run".

create table if not exists public.quick_notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null default '',
  content text not null,
  pinned boolean not null default false,
  tone text not null default 'peach',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists quick_notes_user_id_idx on public.quick_notes(user_id);

alter table public.quick_notes enable row level security;

create policy "Usuarios ven sus propias quick_notes"
  on public.quick_notes for select
  using (auth.uid() = user_id);

create policy "Usuarios crean sus propias quick_notes"
  on public.quick_notes for insert
  with check (auth.uid() = user_id);

create policy "Usuarios editan sus propias quick_notes"
  on public.quick_notes for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Usuarios borran sus propias quick_notes"
  on public.quick_notes for delete
  using (auth.uid() = user_id);

-- ---------------------------------------------------------------------------

create table if not exists public.countdowns (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  target_date date not null,
  icon text not null default 'gift',
  tone text not null default 'lavender',
  created_at timestamptz not null default now()
);

create index if not exists countdowns_user_id_idx on public.countdowns(user_id);

alter table public.countdowns enable row level security;

create policy "Usuarios ven sus propios countdowns"
  on public.countdowns for select
  using (auth.uid() = user_id);

create policy "Usuarios crean sus propios countdowns"
  on public.countdowns for insert
  with check (auth.uid() = user_id);

create policy "Usuarios editan sus propios countdowns"
  on public.countdowns for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Usuarios borran sus propios countdowns"
  on public.countdowns for delete
  using (auth.uid() = user_id);
