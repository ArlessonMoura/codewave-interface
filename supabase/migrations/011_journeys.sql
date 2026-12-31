-- =============================================================================
-- Migration 011: Jornadas / Cursos Dinâmicos (Múltiplas Jornadas + Patentes
-- Editáveis + Vínculo em Blocos, Trilhas e Turmas)
-- =============================================================================

-- 1. Tabela de Jornadas / Cursos
create table if not exists public.journeys (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  subtitle text not null default '',
  description text not null default '',
  badge_label text not null default 'JORNADA',
  icon_name text not null default 'rocket',
  ranks jsonb not null default '[]'::jsonb,
  is_default boolean not null default false,
  status text not null default 'published' check (status in ('draft', 'published')),
  order_index integer not null default 0,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_journeys_order
  on public.journeys (order_index);

-- 2. Seed inicial da Jornada oficial principal (Bootcamp Full Stack)
insert into public.journeys (
  slug,
  name,
  subtitle,
  description,
  badge_label,
  icon_name,
  ranks,
  is_default,
  status,
  order_index
)
values (
  'bootcamp-full-stack',
  'Bootcamp Full Stack',
  'Do terminal ao deploy',
  'Trilha prática completa de Fundamentos, Front-end, Back-end e Módulo Especial com aulas ao vivo e projetos no GitHub.',
  'PRINCIPAL',
  'rocket',
  '[
    {"minPct": 0,   "code": "LVL.01", "title": "CADETE_TERMINAL",     "hint": "Conexão neural iniciada. Conclua as primeiras trilhas de Fundamentos para acender o circuito."},
    {"minPct": 15,  "code": "LVL.02", "title": "OPERADOR_DE_BASE",    "hint": "Base sólida em construção. Consistência no código destrava a próxima fase."},
    {"minPct": 40,  "code": "LVL.03", "title": "PILOTO_DE_INTERFACE", "hint": "Sistemas front-end ativos — hora de conectar estado, APIs e back-end."},
    {"minPct": 70,  "code": "LVL.04", "title": "ENGENHEIRO_FULLSTACK","hint": "Reta final: consolidando back-end, banco de dados e projetos integrados."},
    {"minPct": 100, "code": "LVL.05", "title": "PILOTO_NEON_MASTER",  "hint": "Jornada Principal 100% sincronizada. Pronto para o Módulo Especial e vagas Full Stack."}
  ]'::jsonb,
  true,
  'published',
  1
)
on conflict (slug) do update set
  name = excluded.name,
  subtitle = excluded.subtitle,
  description = excluded.description,
  ranks = excluded.ranks,
  is_default = excluded.is_default,
  updated_at = now();

-- 3. Vincular track_blocks, tracks e cohorts à tabela public.journeys
alter table public.track_blocks
  add column if not exists journey_id uuid references public.journeys (id) on delete cascade;

update public.track_blocks
set journey_id = (select id from public.journeys where slug = 'bootcamp-full-stack' limit 1)
where journey_id is null;

alter table public.track_blocks
  drop constraint if exists track_blocks_slug_key;

alter table public.track_blocks
  add constraint track_blocks_journey_slug_key unique (journey_id, slug);

create index if not exists idx_track_blocks_journey_order
  on public.track_blocks (journey_id, order_index);

alter table public.tracks
  add column if not exists journey_id uuid references public.journeys (id) on delete cascade;

update public.tracks
set journey_id = (select id from public.journeys where slug = 'bootcamp-full-stack' limit 1)
where journey_id is null;

create index if not exists idx_tracks_journey_order
  on public.tracks (journey_id, order_index);

alter table public.cohorts
  add column if not exists journey_id uuid references public.journeys (id) on delete set null;

update public.cohorts
set journey_id = (select id from public.journeys where slug = 'bootcamp-full-stack' limit 1)
where journey_id is null;

create index if not exists idx_cohorts_journey_id
  on public.cohorts (journey_id);

-- 4. RLS estrito para public.journeys
alter table public.journeys enable row level security;
grant select, insert, update, delete on public.journeys to authenticated;

drop policy if exists "journeys_select_published_or_admin" on public.journeys;
create policy "journeys_select_published_or_admin"
  on public.journeys
  for select
  to authenticated
  using (
    (status = 'published' and deleted_at is null)
    or private.is_admin_master()
  );

drop policy if exists "journeys_admin_insert" on public.journeys;
create policy "journeys_admin_insert"
  on public.journeys
  for insert
  to authenticated
  with check (private.is_admin_master());

drop policy if exists "journeys_admin_update" on public.journeys;
create policy "journeys_admin_update"
  on public.journeys
  for update
  to authenticated
  using (private.is_admin_master())
  with check (private.is_admin_master());

drop policy if exists "journeys_admin_delete" on public.journeys;
create policy "journeys_admin_delete"
  on public.journeys
  for delete
  to authenticated
  using (private.is_admin_master());
