-- Fase 9: Tabla journal_entries (Mi Diario) con Row Level Security (RLS)
-- Copia y pega este script en el SQL Editor de tu proyecto Supabase y pulsa "Run".

create table if not exists public.journal_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  entry_date date not null default current_date,
  title text not null default '',
  content text not null,
  mood text not null default 'tranquila',
  tags text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists journal_entries_user_date_idx
  on public.journal_entries(user_id, entry_date desc);

alter table public.journal_entries enable row level security;

create policy "Usuarios ven sus propias journal_entries"
  on public.journal_entries for select
  using (auth.uid() = user_id);

create policy "Usuarios crean sus propias journal_entries"
  on public.journal_entries for insert
  with check (auth.uid() = user_id);

create policy "Usuarios editan sus propias journal_entries"
  on public.journal_entries for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Usuarios borran sus propias journal_entries"
  on public.journal_entries for delete
  using (auth.uid() = user_id);
