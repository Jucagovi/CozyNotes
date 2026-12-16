-- Fase 17: Tabla wishlist_items (Lista de Deseos) con Row Level Security (RLS)
-- Copia y pega este script en el SQL Editor de tu proyecto Supabase y pulsa "Run".

create table if not exists public.wishlist_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  url text not null default '',
  price numeric(10,2),
  category text not null default 'Caprichos',
  priority text not null default 'media' check (priority in ('baja', 'media', 'alta')),
  purchased boolean not null default false,
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists wishlist_items_user_idx on public.wishlist_items(user_id);

alter table public.wishlist_items enable row level security;

create policy "Usuarios ven sus propios wishlist_items"
  on public.wishlist_items for select
  using (auth.uid() = user_id);

create policy "Usuarios crean sus propios wishlist_items"
  on public.wishlist_items for insert
  with check (auth.uid() = user_id);

create policy "Usuarios editan sus propios wishlist_items"
  on public.wishlist_items for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Usuarios borran sus propios wishlist_items"
  on public.wishlist_items for delete
  using (auth.uid() = user_id);
