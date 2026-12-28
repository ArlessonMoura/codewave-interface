-- =============================================================================
-- Migration 002: Domínio Core do Bootcamp Full Stack (Trilha Neon)
-- Origem das regras de negócio: https://bootcampjs.netlify.app/
--   - Turmas de 20 a 30 alunos, duração >= 10 meses, carga >= 4h/semana
--   - Mensalidade base a partir de R$ 170/mês com desconto de R$ 20 a cada 2 indicações
--   - 3 blocos principais (Fundamentos, Front-end, Back-end) + Módulo Especial (Extra)
--     adquirido separadamente após conclusão do bootcamp principal
--   - Progresso por tópico/módulo e entregas de projetos práticos (individuais/grupo)
-- =============================================================================

-- 1. Perfis de alunos/instrutores (estende auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  whatsapp text,
  role text not null default 'student'
    check (role in ('student', 'instructor', 'admin')),
  referred_by_name text,
  referred_by_user_id uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Turmas (cohorts)
create table if not exists public.cohorts (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  ideal_students integer not null default 20 check (ideal_students > 0),
  max_students integer not null default 30 check (max_students >= ideal_students),
  weekly_hours numeric(4, 1) not null default 4.0 check (weekly_hours >= 4.0),
  min_duration_months integer not null default 10 check (min_duration_months >= 1),
  base_monthly_fee_cents integer not null default 17000 check (base_monthly_fee_cents >= 0),
  startup_challenge_enabled boolean not null default false,
  status text not null default 'open'
    check (status in ('open', 'active', 'completed', 'archived')),
  starts_at date,
  ends_at date,
  created_at timestamptz not null default now()
);

-- 3. Vínculo opcional da chave de convite com uma turma
alter table public.invite_keys
  add column if not exists cohort_id uuid references public.cohorts (id) on delete set null;

-- 4. Matrículas (entitlement do módulo extra + regra de desconto por indicação)
create table if not exists public.enrollments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  cohort_id uuid not null references public.cohorts (id) on delete cascade,
  status text not null default 'active'
    check (status in ('active', 'completed', 'paused', 'cancelled')),
  completed_main_bootcamp boolean not null default false,
  has_extra_module boolean not null default false,
  referral_count integer not null default 0 check (referral_count >= 0),
  -- Regra oficial: a cada 2 pessoas indicadas, R$ 20,00 (2000 centavos) de desconto
  monthly_discount_cents integer generated always as ((referral_count / 2) * 2000) stored,
  enrolled_at timestamptz not null default now(),
  unique (user_id, cohort_id)
);

-- 5. Progresso persistente de tópicos/projetos por aluno
create table if not exists public.user_topic_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  track_slug text not null,
  module_id text not null,
  item_key text not null,
  completed_at timestamptz not null default now(),
  unique (user_id, item_key)
);

create index if not exists idx_user_topic_progress_user_track
  on public.user_topic_progress (user_id, track_slug);

-- 6. Entregas de projetos práticos (individuais, em grupo ou startup da turma)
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

-- =============================================================================
-- Row Level Security (RLS)
-- =============================================================================

alter table public.profiles enable row level security;
alter table public.cohorts enable row level security;
alter table public.enrollments enable row level security;
alter table public.user_topic_progress enable row level security;
alter table public.project_submissions enable row level security;

-- Helper para verificar papel de instrutor/admin
create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role in ('instructor', 'admin')
  );
$$;

-- Policies: profiles
drop policy if exists "profiles_select_own_or_staff" on public.profiles;
create policy "profiles_select_own_or_staff"
  on public.profiles for select
  to authenticated
  using (id = auth.uid() or public.is_staff());

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own"
  on public.profiles for insert
  to authenticated
  with check (id = auth.uid() and role = 'student');

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles for update
  to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

-- Policies: cohorts (alunos veem turmas em que estão matriculados; staff vê todas)
drop policy if exists "cohorts_select_enrolled_or_staff" on public.cohorts;
create policy "cohorts_select_enrolled_or_staff"
  on public.cohorts for select
  to authenticated
  using (
    public.is_staff()
    or exists (
      select 1 from public.enrollments e
      where e.cohort_id = cohorts.id
        and e.user_id = auth.uid()
    )
  );

-- Policies: enrollments (somente leitura pelo aluno; escrita apenas staff/service)
drop policy if exists "enrollments_select_own_or_staff" on public.enrollments;
create policy "enrollments_select_own_or_staff"
  on public.enrollments for select
  to authenticated
  using (user_id = auth.uid() or public.is_staff());

-- Policies: user_topic_progress (aluno gerencia o próprio progresso; staff lê tudo)
drop policy if exists "progress_select_own_or_staff" on public.user_topic_progress;
create policy "progress_select_own_or_staff"
  on public.user_topic_progress for select
  to authenticated
  using (user_id = auth.uid() or public.is_staff());

drop policy if exists "progress_insert_own" on public.user_topic_progress;
create policy "progress_insert_own"
  on public.user_topic_progress for insert
  to authenticated
  with check (user_id = auth.uid());

drop policy if exists "progress_delete_own" on public.user_topic_progress;
create policy "progress_delete_own"
  on public.user_topic_progress for delete
  to authenticated
  using (user_id = auth.uid());

-- Policies: project_submissions (aluno envia/edita própria entrega; staff revisa)
drop policy if exists "submissions_select_own_or_staff" on public.project_submissions;
create policy "submissions_select_own_or_staff"
  on public.project_submissions for select
  to authenticated
  using (user_id = auth.uid() or public.is_staff());

drop policy if exists "submissions_insert_own" on public.project_submissions;
create policy "submissions_insert_own"
  on public.project_submissions for insert
  to authenticated
  with check (user_id = auth.uid());

drop policy if exists "submissions_update_own_or_staff" on public.project_submissions;
create policy "submissions_update_own_or_staff"
  on public.project_submissions for update
  to authenticated
  using (user_id = auth.uid() or public.is_staff())
  with check (user_id = auth.uid() or public.is_staff());
