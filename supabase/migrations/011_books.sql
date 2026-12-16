-- Fase 13: Tabla books (Rincón de Lectura) con Row Level Security (RLS)
-- Copia y pega este script en el SQL Editor de tu proyecto Supabase y pulsa "Run".

create table if not exists public.books (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  author text not null default '',
  status text not null default 'to_read' check (status in ('to_read', 'reading', 'finished')),
  current_page integer not null default 0 check (current_page >= 0),
  total_pages integer not null default 0 check (total_pages >= 0),
  rating integer not null default 0 check (rating >= 0 and rating <= 5),
  review text not null default '',
  tone text not null default 'peach',
  finished_at date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists books_user_status_idx on public.books(user_id, status);

alter table public.books enable row level security;

create policy "Usuarios ven sus propios books"
  on public.books for select
  using (auth.uid() = user_id);

create policy "Usuarios crean sus propios books"
  on public.books for insert
  with check (auth.uid() = user_id);

create policy "Usuarios editan sus propios books"
  on public.books for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Usuarios borran sus propios books"
  on public.books for delete
  using (auth.uid() = user_id);
