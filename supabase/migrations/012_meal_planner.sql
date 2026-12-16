-- Fase 14: Tablas meal_plans y shopping_list_items (Planificador de Comidas) con RLS
-- Copia y pega este script en el SQL Editor de tu proyecto Supabase y pulsa "Run".

create table if not exists public.meal_plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  meal_date date not null,
  meal_slot text not null check (meal_slot in ('breakfast', 'lunch', 'dinner', 'snack')),
  meal_text text not null default '',
  updated_at timestamptz not null default now(),
  unique (user_id, meal_date, meal_slot)
);

create index if not exists meal_plans_user_date_idx
  on public.meal_plans(user_id, meal_date);

alter table public.meal_plans enable row level security;

create policy "Usuarios ven sus propios meal_plans"
  on public.meal_plans for select
  using (auth.uid() = user_id);

create policy "Usuarios crean sus propios meal_plans"
  on public.meal_plans for insert
  with check (auth.uid() = user_id);

create policy "Usuarios editan sus propios meal_plans"
  on public.meal_plans for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Usuarios borran sus propios meal_plans"
  on public.meal_plans for delete
  using (auth.uid() = user_id);

-- ---------------------------------------------------------------------------

create table if not exists public.shopping_list_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  category text not null default 'Despensa',
  checked boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists shopping_list_user_idx on public.shopping_list_items(user_id);

alter table public.shopping_list_items enable row level security;

create policy "Usuarios ven sus propios shopping_list_items"
  on public.shopping_list_items for select
  using (auth.uid() = user_id);

create policy "Usuarios crean sus propios shopping_list_items"
  on public.shopping_list_items for insert
  with check (auth.uid() = user_id);

create policy "Usuarios editan sus propios shopping_list_items"
  on public.shopping_list_items for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Usuarios borran sus propios shopping_list_items"
  on public.shopping_list_items for delete
  using (auth.uid() = user_id);
