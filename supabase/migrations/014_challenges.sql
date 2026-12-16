-- Fase 16: Tablas challenges y challenge_days (Retos personales) con RLS
-- Copia y pega este script en el SQL Editor de tu proyecto Supabase y pulsa "Run".

create table if not exists public.challenges (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  reward text not null default '',
  duration_days integer not null default 30 check (duration_days >= 1 and duration_days <= 365),
  tone text not null default 'lavender',
  start_date date not null default current_date,
  created_at timestamptz not null default now()
);

create index if not exists challenges_user_id_idx on public.challenges(user_id);

alter table public.challenges enable row level security;

create policy "Usuarios ven sus propios challenges"
  on public.challenges for select
  using (auth.uid() = user_id);

create policy "Usuarios crean sus propios challenges"
  on public.challenges for insert
  with check (auth.uid() = user_id);

create policy "Usuarios editan sus propios challenges"
  on public.challenges for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Usuarios borran sus propios challenges"
  on public.challenges for delete
  using (auth.uid() = user_id);

-- ---------------------------------------------------------------------------

create table if not exists public.challenge_days (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  challenge_id uuid not null references public.challenges(id) on delete cascade,
  day_number integer not null check (day_number >= 1),
  completed_at timestamptz not null default now(),
  unique (challenge_id, day_number)
);

create index if not exists challenge_days_challenge_idx
  on public.challenge_days(challenge_id);

alter table public.challenge_days enable row level security;

create policy "Usuarios ven sus propios challenge_days"
  on public.challenge_days for select
  using (auth.uid() = user_id);

create policy "Usuarios crean sus propios challenge_days"
  on public.challenge_days for insert
  with check (auth.uid() = user_id);

create policy "Usuarios borran sus propios challenge_days"
  on public.challenge_days for delete
  using (auth.uid() = user_id);
