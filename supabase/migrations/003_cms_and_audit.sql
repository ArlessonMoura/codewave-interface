-- =============================================================================
-- Migration 003 (v2.0): CMS Dinâmico (Studio VS Code), Progresso, Forms, Storage e Auditoria
-- Referências: PRODUCT_SPEC.md (BR-023..BR-025) | ARCHITECTURE.md (ADR-010, ADR-011)
-- =============================================================================

-- 1. Trilhas / Tecnologias dinâmicas (seed inicial das 17 trilhas oficiais)
create table if not exists public.tracks (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  block text not null check (block in ('Fundamentos', 'Front-end', 'Back-end', 'Especial')),
  category text not null check (category in ('fundamentos', 'frontend', 'backend', 'especial')),
  category_label text not null,
  is_extra boolean not null default false,
  icon_url text not null default '/img/fundamentos.svg',
  order_index integer not null default 0,
  status text not null default 'published' check (status in ('draft', 'published')),
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_tracks_order on public.tracks (order_index);

-- 2. Módulos de cada trilha
create table if not exists public.modules (
  id uuid primary key default gen_random_uuid(),
  track_id uuid not null references public.tracks (id) on delete cascade,
  slug text not null unique,
  title text not null,
  meta text,
  tag text,
  description text,
  project_prompt text,
  is_group_project boolean not null default false,
  order_index integer not null default 0,
  status text not null default 'published' check (status in ('draft', 'published')),
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_modules_track_order on public.modules (track_id, order_index);

-- 3. Aulas / Tópicos com conteúdo híbrido padronizado (Tiptap JSON + HTML sanitizado)
create table if not exists public.lessons (
  id uuid primary key default gen_random_uuid(),
  module_id uuid not null references public.modules (id) on delete cascade,
  slug text not null,
  title text not null,
  content_json jsonb not null default '{"type":"doc","content":[]}'::jsonb,
  content_html text not null default '',
  order_index integer not null default 0,
  status text not null default 'published' check (status in ('draft', 'published')),
  published_at timestamptz,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (module_id, slug)
);

create index if not exists idx_lessons_module_order on public.lessons (module_id, order_index);

-- 4. Progresso persistente do estudante por aula/item
create table if not exists public.user_lesson_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  lesson_id uuid references public.lessons (id) on delete cascade,
  track_slug text not null,
  item_key text not null,
  completed_at timestamptz not null default now(),
  unique (user_id, item_key)
);

create index if not exists idx_user_lesson_progress_user_track
  on public.user_lesson_progress (user_id, track_slug);

-- 5. Entregas de projetos práticos (individuais, em grupo ou startup da turma)
create table if not exists public.project_submissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  cohort_id uuid references public.cohorts (id) on delete set null,
  track_slug text not null,
  module_id text not null,
  repo_url text not null,
  deploy_url text,
  is_group_project boolean not null default false,
  status text not null default 'submitted'
    check (status in ('submitted', 'in_review', 'approved', 'changes_requested')),
  instructor_feedback text,
  submitted_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 6. Respostas de blocos interativos / forms nas aulas (quiz, checklist, formulário)
create table if not exists public.lesson_form_responses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  lesson_id uuid not null references public.lessons (id) on delete cascade,
  block_id text not null,
  form_type text not null check (form_type in ('quiz', 'checklist', 'project')),
  answers_json jsonb not null default '{}'::jsonb,
  score numeric(5, 2),
  submitted_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, lesson_id, block_id)
);

-- 7. Trilha de Auditoria Imutável do Adm Master (BR-023 / RNF-015 / ADR-011)
create table if not exists public.admin_audit_logs (
  id uuid primary key default gen_random_uuid(),
  admin_id uuid references auth.users (id) on delete set null,
  target_table text not null,
  target_id text not null,
  action text not null
    check (action in ('create', 'update', 'override', 'discount', 'soft_delete', 'hard_delete', 'publish')),
  before_data jsonb,
  after_data jsonb,
  reason text,
  created_at timestamptz not null default now()
);

create index if not exists idx_audit_logs_target on public.admin_audit_logs (target_table, target_id);
create index if not exists idx_audit_logs_created on public.admin_audit_logs (created_at desc);

-- Garante imutabilidade de admin_audit_logs mesmo sob chamadas SQL acidentais
create or replace function public.prevent_audit_log_mutation()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  raise exception 'Registros em admin_audit_logs são imutáveis e não podem ser alterados ou removidos.';
end;
$$;

-- Índices adicionais em chaves estrangeiras (Supabase Performance Advisors)
create index if not exists idx_user_lesson_progress_lesson on public.user_lesson_progress (lesson_id);
create index if not exists idx_project_submissions_user on public.project_submissions (user_id);
create index if not exists idx_project_submissions_cohort on public.project_submissions (cohort_id);
create index if not exists idx_lesson_form_responses_lesson on public.lesson_form_responses (lesson_id);
create index if not exists idx_admin_audit_logs_admin on public.admin_audit_logs (admin_id);

drop trigger if exists trg_prevent_audit_log_mutation on public.admin_audit_logs;
create trigger trg_prevent_audit_log_mutation
  before update or delete on public.admin_audit_logs
  for each row
  execute function public.prevent_audit_log_mutation();

-- Helper: verifica se estudante tem acesso habilitado ao Módulo Especial (BR-015)
create or replace function public.can_access_extra_module(p_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select
    public.is_admin_master()
    or (
      p_user_id = (select auth.uid())
      and exists (
        select 1
        from public.enrollments e
        where e.user_id = p_user_id
          and e.completed_main_bootcamp = true
          and e.has_extra_module = true
          and e.deleted_at is null
      )
    );
$$;

revoke all on function public.can_access_extra_module(uuid) from public;
grant execute on function public.can_access_extra_module(uuid) to authenticated;

-- =============================================================================
-- Row Level Security (RLS)
-- =============================================================================

alter table public.tracks enable row level security;
alter table public.modules enable row level security;
alter table public.lessons enable row level security;
alter table public.user_lesson_progress enable row level security;
alter table public.project_submissions enable row level security;
alter table public.lesson_form_responses enable row level security;
alter table public.admin_audit_logs enable row level security;

-- tracks: publicados visíveis a todos os autenticados (vitrine inclusive Especial); rascunhos só Adm Master
drop policy if exists "tracks_select_published_or_admin" on public.tracks;
create policy "tracks_select_published_or_admin"
  on public.tracks for select
  to authenticated
  using ((status = 'published' and deleted_at is null) or public.is_admin_master());

drop policy if exists "tracks_admin_write" on public.tracks;
drop policy if exists "tracks_admin_insert" on public.tracks;
create policy "tracks_admin_insert"
  on public.tracks for insert
  to authenticated
  with check (public.is_admin_master());

drop policy if exists "tracks_admin_update" on public.tracks;
create policy "tracks_admin_update"
  on public.tracks for update
  to authenticated
  using (public.is_admin_master())
  with check (public.is_admin_master());

drop policy if exists "tracks_admin_delete" on public.tracks;
create policy "tracks_admin_delete"
  on public.tracks for delete
  to authenticated
  using (public.is_admin_master());

-- modules: publicados visíveis como ementa/vitrine; escrita exclusiva Adm Master
drop policy if exists "modules_select_published_or_admin" on public.modules;
create policy "modules_select_published_or_admin"
  on public.modules for select
  to authenticated
  using ((status = 'published' and deleted_at is null) or public.is_admin_master());

drop policy if exists "modules_admin_write" on public.modules;
drop policy if exists "modules_admin_insert" on public.modules;
create policy "modules_admin_insert"
  on public.modules for insert
  to authenticated
  with check (public.is_admin_master());

drop policy if exists "modules_admin_update" on public.modules;
create policy "modules_admin_update"
  on public.modules for update
  to authenticated
  using (public.is_admin_master())
  with check (public.is_admin_master());

drop policy if exists "modules_admin_delete" on public.modules;
create policy "modules_admin_delete"
  on public.modules for delete
  to authenticated
  using (public.is_admin_master());

-- lessons: aulas extras exigem can_access_extra_module(auth.uid()) (BR-015)
drop policy if exists "lessons_select_authorized_or_admin" on public.lessons;
create policy "lessons_select_authorized_or_admin"
  on public.lessons for select
  to authenticated
  using (
    public.is_admin_master()
    or (
      status = 'published'
      and deleted_at is null
      and exists (
        select 1
        from public.modules m
        join public.tracks t on t.id = m.track_id
        where m.id = lessons.module_id
          and m.status = 'published'
          and m.deleted_at is null
          and t.status = 'published'
          and t.deleted_at is null
          and (t.is_extra = false or public.can_access_extra_module((select auth.uid())))
      )
    )
  );

drop policy if exists "lessons_admin_write" on public.lessons;
drop policy if exists "lessons_admin_insert" on public.lessons;
create policy "lessons_admin_insert"
  on public.lessons for insert
  to authenticated
  with check (public.is_admin_master());

drop policy if exists "lessons_admin_update" on public.lessons;
create policy "lessons_admin_update"
  on public.lessons for update
  to authenticated
  using (public.is_admin_master())
  with check (public.is_admin_master());

drop policy if exists "lessons_admin_delete" on public.lessons;
create policy "lessons_admin_delete"
  on public.lessons for delete
  to authenticated
  using (public.is_admin_master());

-- user_lesson_progress
drop policy if exists "lesson_progress_select_own_or_admin" on public.user_lesson_progress;
create policy "lesson_progress_select_own_or_admin"
  on public.user_lesson_progress for select
  to authenticated
  using (user_id = (select auth.uid()) or public.is_admin_master());

drop policy if exists "lesson_progress_insert_own_or_admin" on public.user_lesson_progress;
create policy "lesson_progress_insert_own_or_admin"
  on public.user_lesson_progress for insert
  to authenticated
  with check (user_id = (select auth.uid()) or public.is_admin_master());

drop policy if exists "lesson_progress_delete_own_or_admin" on public.user_lesson_progress;
create policy "lesson_progress_delete_own_or_admin"
  on public.user_lesson_progress for delete
  to authenticated
  using (user_id = (select auth.uid()) or public.is_admin_master());

-- project_submissions
drop policy if exists "submissions_select_own_or_admin" on public.project_submissions;
create policy "submissions_select_own_or_admin"
  on public.project_submissions for select
  to authenticated
  using (user_id = (select auth.uid()) or public.is_admin_master());

drop policy if exists "submissions_insert_own_or_admin" on public.project_submissions;
create policy "submissions_insert_own_or_admin"
  on public.project_submissions for insert
  to authenticated
  with check (user_id = (select auth.uid()) or public.is_admin_master());

drop policy if exists "submissions_update_own_or_admin" on public.project_submissions;
create policy "submissions_update_own_or_admin"
  on public.project_submissions for update
  to authenticated
  using (user_id = (select auth.uid()) or public.is_admin_master())
  with check (user_id = (select auth.uid()) or public.is_admin_master());

drop policy if exists "submissions_delete_admin_only" on public.project_submissions;
create policy "submissions_delete_admin_only"
  on public.project_submissions for delete
  to authenticated
  using (public.is_admin_master());

-- lesson_form_responses
drop policy if exists "form_responses_own_or_admin" on public.lesson_form_responses;
create policy "form_responses_own_or_admin"
  on public.lesson_form_responses for all
  to authenticated
  using (user_id = (select auth.uid()) or public.is_admin_master())
  with check (user_id = (select auth.uid()) or public.is_admin_master());

-- admin_audit_logs (somente leitura e inserção pelo Adm Master; imutável)
drop policy if exists "audit_logs_select_admin" on public.admin_audit_logs;
create policy "audit_logs_select_admin"
  on public.admin_audit_logs for select
  to authenticated
  using (public.is_admin_master());

drop policy if exists "audit_logs_insert_admin" on public.admin_audit_logs;
create policy "audit_logs_insert_admin"
  on public.admin_audit_logs for insert
  to authenticated
  with check (public.is_admin_master());

-- =============================================================================
-- Supabase Storage: bucket lesson-media para imagens/emblemas do Studio
-- =============================================================================
insert into storage.buckets (id, name, public)
values ('lesson-media', 'lesson-media', false)
on conflict (id) do nothing;

drop policy if exists "lesson_media_read_authenticated" on storage.objects;
create policy "lesson_media_read_authenticated"
  on storage.objects for select
  to authenticated
  using (bucket_id = 'lesson-media');

drop policy if exists "lesson_media_admin_write" on storage.objects;
drop policy if exists "lesson_media_admin_insert" on storage.objects;
create policy "lesson_media_admin_insert"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'lesson-media' and public.is_admin_master());

drop policy if exists "lesson_media_admin_update" on storage.objects;
create policy "lesson_media_admin_update"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'lesson-media' and public.is_admin_master())
  with check (bucket_id = 'lesson-media' and public.is_admin_master());

drop policy if exists "lesson_media_admin_delete" on storage.objects;
create policy "lesson_media_admin_delete"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'lesson-media' and public.is_admin_master());

-- =============================================================================
-- Seed Idempotente das 17 Trilhas Oficiais (bootcampjs.netlify.app)
-- =============================================================================
insert into public.tracks (slug, name, block, category, category_label, is_extra, icon_url, order_index, status)
values
  ('fundamentos',  'Fundamentos',  'Fundamentos', 'fundamentos', 'Fundamentos',      false, '/img/fundamentos.svg',  1,  'published'),
  ('linux',        'Linux',        'Fundamentos', 'fundamentos', 'Fundamentos',      false, '/img/linux.svg',        2,  'published'),
  ('github',       'GitHub',       'Fundamentos', 'fundamentos', 'Fundamentos',      false, '/img/github.svg',       3,  'published'),
  ('html5',        'HTML5',        'Fundamentos', 'fundamentos', 'Fundamentos',      false, '/img/html5.svg',        4,  'published'),
  ('css3',         'CSS3',         'Fundamentos', 'fundamentos', 'Fundamentos',      false, '/img/css3.svg',         5,  'published'),
  ('bootstrap',    'Bootstrap',    'Fundamentos', 'fundamentos', 'Fundamentos',      false, '/img/bootstrap.svg',    6,  'published'),
  ('tailwind',     'Tailwind CSS', 'Fundamentos', 'fundamentos', 'Fundamentos',      false, '/img/tailwind.svg',     7,  'published'),
  ('javascript',   'JavaScript',   'Fundamentos', 'fundamentos', 'Fundamentos',      false, '/img/javascript.svg',   8,  'published'),
  ('react',        'React',        'Front-end',   'frontend',    'Front-end',        false, '/img/react.svg',        9,  'published'),
  ('nodejs',       'Node.js',      'Back-end',    'backend',     'Back-end',         false, '/img/nodejs.svg',       10, 'published'),
  ('express',      'Express',      'Back-end',    'backend',     'Back-end',         false, '/img/express.svg',      11, 'published'),
  ('postgre',      'PostgreSQL',   'Back-end',    'backend',     'Back-end',         false, '/img/postgre.svg',      12, 'published'),
  ('sequelize',    'Sequelize',    'Back-end',    'backend',     'Back-end',         false, '/img/sequelize.svg',    13, 'published'),
  ('mongodb',      'MongoDB',      'Back-end',    'backend',     'Back-end',         false, '/img/mongodb.svg',      14, 'published'),
  ('electronjs',   'Electron.js',  'Especial',    'especial',    'Especial (Extra)', true,  '/img/electronjs.svg',   15, 'published'),
  ('react-native', 'React Native', 'Especial',    'especial',    'Especial (Extra)', true,  '/img/react-native.svg', 16, 'published'),
  ('aws',          'AWS',          'Especial',    'especial',    'Especial (Extra)', true,  '/img/aws.svg',          17, 'published')
on conflict (slug) do update
set
  name = excluded.name,
  block = excluded.block,
  category = excluded.category,
  category_label = excluded.category_label,
  is_extra = excluded.is_extra,
  icon_url = excluded.icon_url,
  order_index = excluded.order_index,
  updated_at = now();
