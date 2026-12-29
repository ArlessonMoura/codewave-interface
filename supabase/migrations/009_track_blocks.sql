-- =============================================================================
-- Migration 009: Blocos de Trilhas Dinâmicos (Nome, Ícone, Ordem e Flag Extra)
-- =============================================================================

-- 1. Tabela dinâmica de blocos de trilhas
create table if not exists public.track_blocks (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  label text not null,
  icon_name text not null default 'layers',
  icon_url text,
  is_extra boolean not null default false,
  order_index integer not null default 0,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_track_blocks_order
  on public.track_blocks (order_index);

-- 2. Seed inicial preservando exatamente os 4 blocos oficiais e seus ícones atuais
insert into public.track_blocks (slug, name, label, icon_name, is_extra, order_index)
values
  ('fundamentos', 'Fundamentos', 'Fundamentos', 'book-open', false, 1),
  ('frontend', 'Front-end', 'Front-end', 'code-2', false, 2),
  ('backend', 'Back-end', 'Back-end', 'server', false, 3),
  ('especial', 'Especial', 'Especial (Extra)', 'sparkles', true, 4)
on conflict (slug) do update set
  name = excluded.name,
  label = excluded.label,
  icon_name = excluded.icon_name,
  is_extra = excluded.is_extra,
  order_index = excluded.order_index,
  updated_at = now();

-- 3. Remove constraints fixas de public.tracks e vincula block_id
alter table public.tracks
  drop constraint if exists tracks_block_check,
  drop constraint if exists tracks_category_check;

alter table public.tracks
  add column if not exists block_id uuid references public.track_blocks (id) on delete set null;

create index if not exists idx_tracks_block_id
  on public.tracks (block_id);

update public.tracks t
set block_id = b.id
from public.track_blocks b
where t.category = b.slug
  and t.block_id is null;

-- 4. RLS estrito e permissões Data API para public.track_blocks
alter table public.track_blocks enable row level security;

grant select, insert, update, delete on public.track_blocks to authenticated;

drop policy if exists "track_blocks_select_active_or_admin" on public.track_blocks;
create policy "track_blocks_select_active_or_admin"
  on public.track_blocks
  for select
  to authenticated
  using (deleted_at is null or private.is_admin_master());

drop policy if exists "track_blocks_admin_insert" on public.track_blocks;
create policy "track_blocks_admin_insert"
  on public.track_blocks
  for insert
  to authenticated
  with check (private.is_admin_master());

drop policy if exists "track_blocks_admin_update" on public.track_blocks;
create policy "track_blocks_admin_update"
  on public.track_blocks
  for update
  to authenticated
  using (private.is_admin_master())
  with check (private.is_admin_master());

drop policy if exists "track_blocks_admin_delete" on public.track_blocks;
create policy "track_blocks_admin_delete"
  on public.track_blocks
  for delete
  to authenticated
  using (private.is_admin_master());
