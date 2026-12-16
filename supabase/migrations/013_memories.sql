-- Fase 15: Tabla memories + Bucket privado en Supabase Storage con RLS
-- Copia y pega este script en el SQL Editor de tu proyecto Supabase y pulsa "Run".

create table if not exists public.memories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  description text not null default '',
  memory_date date not null default current_date,
  tag text not null default 'Especial',
  photo_path text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists memories_user_date_idx
  on public.memories(user_id, memory_date desc);

alter table public.memories enable row level security;

create policy "Usuarios ven sus propios memories"
  on public.memories for select
  using (auth.uid() = user_id);

create policy "Usuarios crean sus propios memories"
  on public.memories for insert
  with check (auth.uid() = user_id);

create policy "Usuarios editan sus propios memories"
  on public.memories for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Usuarios borran sus propios memories"
  on public.memories for delete
  using (auth.uid() = user_id);

-- Bucket privado para fotos de recuerdos (carpeta por user_id: {user_id}/{filename})
insert into storage.buckets (id, name, public)
values ('memories', 'memories', false)
on conflict (id) do nothing;

create policy "Usuarios leen sus propias fotos de memories"
  on storage.objects for select
  using (
    bucket_id = 'memories'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "Usuarios suben sus propias fotos de memories"
  on storage.objects for insert
  with check (
    bucket_id = 'memories'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "Usuarios borran sus propias fotos de memories"
  on storage.objects for delete
  using (
    bucket_id = 'memories'
    and auth.uid()::text = (storage.foldername(name))[1]
  );
