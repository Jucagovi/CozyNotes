-- Fase 18: Tabla year_reviews (Reflexiones del Resumen del Año) con RLS
-- Copia y pega este script en el SQL Editor de tu proyecto Supabase y pulsa "Run".

create table if not exists public.year_reviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  review_year integer not null,
  word_of_year text not null default '',
  highlights text not null default '',
  lessons text not null default '',
  gratitude text not null default '',
  updated_at timestamptz not null default now(),
  unique (user_id, review_year)
);

create index if not exists year_reviews_user_year_idx
  on public.year_reviews(user_id, review_year);

alter table public.year_reviews enable row level security;

create policy "Usuarios ven sus propios year_reviews"
  on public.year_reviews for select
  using (auth.uid() = user_id);

create policy "Usuarios crean sus propios year_reviews"
  on public.year_reviews for insert
  with check (auth.uid() = user_id);

create policy "Usuarios editan sus propios year_reviews"
  on public.year_reviews for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Usuarios borran sus propios year_reviews"
  on public.year_reviews for delete
  using (auth.uid() = user_id);
