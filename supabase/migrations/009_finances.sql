-- Fase 11: Tablas finance_transactions y finance_budgets (Mis Finanzas) con RLS
-- Copia y pega este script en el SQL Editor de tu proyecto Supabase y pulsa "Run".

create table if not exists public.finance_transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  tx_type text not null check (tx_type in ('income', 'expense')),
  amount numeric(10,2) not null check (amount > 0),
  category text not null default 'Comida',
  description text not null default '',
  tx_date date not null default current_date,
  created_at timestamptz not null default now()
);

create index if not exists finance_transactions_user_date_idx
  on public.finance_transactions(user_id, tx_date desc);

alter table public.finance_transactions enable row level security;

create policy "Usuarios ven sus propias finance_transactions"
  on public.finance_transactions for select
  using (auth.uid() = user_id);

create policy "Usuarios crean sus propias finance_transactions"
  on public.finance_transactions for insert
  with check (auth.uid() = user_id);

create policy "Usuarios editan sus propias finance_transactions"
  on public.finance_transactions for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Usuarios borran sus propias finance_transactions"
  on public.finance_transactions for delete
  using (auth.uid() = user_id);

-- ---------------------------------------------------------------------------

create table if not exists public.finance_budgets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  month_key text not null, -- formato YYYY-MM
  category text not null,
  monthly_limit numeric(10,2) not null check (monthly_limit >= 0),
  updated_at timestamptz not null default now(),
  unique (user_id, month_key, category)
);

create index if not exists finance_budgets_user_month_idx
  on public.finance_budgets(user_id, month_key);

alter table public.finance_budgets enable row level security;

create policy "Usuarios ven sus propios finance_budgets"
  on public.finance_budgets for select
  using (auth.uid() = user_id);

create policy "Usuarios crean sus propios finance_budgets"
  on public.finance_budgets for insert
  with check (auth.uid() = user_id);

create policy "Usuarios editan sus propios finance_budgets"
  on public.finance_budgets for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Usuarios borran sus propios finance_budgets"
  on public.finance_budgets for delete
  using (auth.uid() = user_id);
