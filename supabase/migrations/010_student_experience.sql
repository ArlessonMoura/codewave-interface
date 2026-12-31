-- =============================================================================
-- Migration 010: Missão da Semana, Mural de Avisos, Fila de Dúvidas do Meet
-- e Resumo Seguro (LGPD) de Indicações do Estudante
-- =============================================================================

-- 1. Missão da Semana & Mural de Avisos por turma (ou global quando cohort_id IS NULL)
create table if not exists public.cohort_missions (
  id uuid primary key default gen_random_uuid(),
  cohort_id uuid references public.cohorts (id) on delete cascade,
  kind text not null default 'mission' check (kind in ('mission', 'notice')),
  title text not null,
  body text not null default '',
  action_label text,
  action_url text,
  due_at timestamptz,
  is_active boolean not null default true,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_cohort_missions_cohort_active
  on public.cohort_missions (cohort_id, is_active, created_at desc);

create index if not exists idx_cohort_missions_created_by
  on public.cohort_missions (created_by);

alter table public.cohort_missions enable row level security;
grant select, insert, update, delete on public.cohort_missions to authenticated;

drop policy if exists "cohort_missions_select_enrolled_or_admin" on public.cohort_missions;
create policy "cohort_missions_select_enrolled_or_admin"
  on public.cohort_missions
  for select
  to authenticated
  using (
    private.is_admin_master()
    or (
      is_active = true
      and (
        cohort_id is null
        or exists (
          select 1
          from public.enrollments e
          where e.cohort_id = cohort_missions.cohort_id
            and e.user_id = (select auth.uid())
            and e.deleted_at is null
        )
      )
    )
  );

drop policy if exists "cohort_missions_admin_insert" on public.cohort_missions;
create policy "cohort_missions_admin_insert"
  on public.cohort_missions
  for insert
  to authenticated
  with check (private.is_admin_master());

drop policy if exists "cohort_missions_admin_update" on public.cohort_missions;
create policy "cohort_missions_admin_update"
  on public.cohort_missions
  for update
  to authenticated
  using (private.is_admin_master())
  with check (private.is_admin_master());

drop policy if exists "cohort_missions_admin_delete" on public.cohort_missions;
create policy "cohort_missions_admin_delete"
  on public.cohort_missions
  for delete
  to authenticated
  using (private.is_admin_master());

-- 2. Fila de Dúvidas para a Aula ao Vivo (Meet) + FAQ da turma
create table if not exists public.meet_questions (
  id uuid primary key default gen_random_uuid(),
  cohort_id uuid references public.cohorts (id) on delete cascade,
  author_id uuid not null references public.profiles (id) on delete cascade,
  author_display_name text not null default 'Estudante',
  track_slug text,
  lesson_title text,
  title text not null,
  details text not null default '',
  code_snippet text,
  status text not null default 'open' check (status in ('open', 'answered')),
  admin_answer text,
  answered_by uuid references public.profiles (id) on delete set null,
  answered_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_meet_questions_cohort_status
  on public.meet_questions (cohort_id, status, created_at desc);

create index if not exists idx_meet_questions_author
  on public.meet_questions (author_id);

create index if not exists idx_meet_questions_answered_by
  on public.meet_questions (answered_by);

alter table public.meet_questions enable row level security;
grant select, insert, update, delete on public.meet_questions to authenticated;

drop policy if exists "meet_questions_select_cohort_or_admin" on public.meet_questions;
create policy "meet_questions_select_cohort_or_admin"
  on public.meet_questions
  for select
  to authenticated
  using (
    private.is_admin_master()
    or author_id = (select auth.uid())
    or (
      cohort_id is not null
      and exists (
        select 1
        from public.enrollments e
        where e.cohort_id = meet_questions.cohort_id
          and e.user_id = (select auth.uid())
          and e.deleted_at is null
      )
    )
  );

drop policy if exists "meet_questions_insert_own" on public.meet_questions;
create policy "meet_questions_insert_own"
  on public.meet_questions
  for insert
  to authenticated
  with check (
    author_id = (select auth.uid())
    and (
      private.is_admin_master()
      or cohort_id is null
      or exists (
        select 1
        from public.enrollments e
        where e.cohort_id = meet_questions.cohort_id
          and e.user_id = (select auth.uid())
          and e.deleted_at is null
      )
    )
  );

drop policy if exists "meet_questions_update_own_or_admin" on public.meet_questions;
create policy "meet_questions_update_own_or_admin"
  on public.meet_questions
  for update
  to authenticated
  using (
    private.is_admin_master()
    or (author_id = (select auth.uid()) and status = 'open')
  )
  with check (
    private.is_admin_master()
    or (author_id = (select auth.uid()) and status = 'open')
  );

drop policy if exists "meet_questions_delete_own_or_admin" on public.meet_questions;
create policy "meet_questions_delete_own_or_admin"
  on public.meet_questions
  for delete
  to authenticated
  using (
    private.is_admin_master()
    or author_id = (select auth.uid())
  );

-- 3. Votos "+1 Também tenho essa dúvida" na Fila do Meet
create table if not exists public.meet_question_votes (
  question_id uuid not null references public.meet_questions (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (question_id, user_id)
);

create index if not exists idx_meet_question_votes_user
  on public.meet_question_votes (user_id);

alter table public.meet_question_votes enable row level security;
grant select, insert, delete on public.meet_question_votes to authenticated;

drop policy if exists "meet_question_votes_select" on public.meet_question_votes;
create policy "meet_question_votes_select"
  on public.meet_question_votes
  for select
  to authenticated
  using (
    private.is_admin_master()
    or user_id = (select auth.uid())
    or exists (
      select 1
      from public.meet_questions q
      where q.id = meet_question_votes.question_id
        and (
          q.author_id = (select auth.uid())
          or (
            q.cohort_id is not null
            and exists (
              select 1
              from public.enrollments e
              where e.cohort_id = q.cohort_id
                and e.user_id = (select auth.uid())
                and e.deleted_at is null
            )
          )
        )
    )
  );

drop policy if exists "meet_question_votes_insert_own" on public.meet_question_votes;
create policy "meet_question_votes_insert_own"
  on public.meet_question_votes
  for insert
  to authenticated
  with check (user_id = (select auth.uid()));

drop policy if exists "meet_question_votes_delete_own_or_admin" on public.meet_question_votes;
create policy "meet_question_votes_delete_own_or_admin"
  on public.meet_question_votes
  for delete
  to authenticated
  using (
    user_id = (select auth.uid())
    or private.is_admin_master()
  );

-- 4. RPC segura (LGPD) que retorna APENAS os contadores de indicações do próprio usuário logado
-- (zero dados pessoais de terceiros; desconto continua 100% manual pelo Adm Master - BR-022)
create or replace function public.get_my_referral_summary()
returns table (
  total_referred integer,
  active_referred integer,
  eligible_batches integer
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_total integer := 0;
  v_active integer := 0;
begin
  if v_uid is null then
    return query select 0, 0, 0;
    return;
  end if;

  select count(*)::integer
    into v_total
    from public.profiles p
   where p.referred_by_user_id = v_uid
     and p.deleted_at is null;

  select count(distinct p.id)::integer
    into v_active
    from public.profiles p
    join public.enrollments e
      on e.user_id = p.id
     and e.deleted_at is null
     and e.status in ('active', 'completed')
     and e.access_status in ('active', 'grace_period', 'alumni_active')
   where p.referred_by_user_id = v_uid
     and p.deleted_at is null;

  return query select v_total, v_active, floor(v_active / 2.0)::integer;
end;
$$;

revoke all on function public.get_my_referral_summary() from public, anon;
grant execute on function public.get_my_referral_summary() to authenticated;
