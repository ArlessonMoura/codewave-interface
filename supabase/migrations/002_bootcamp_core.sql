-- =============================================================================
-- Migration 002 (v2.0): Domínio Core do Bootcamp Full Stack (Estudante + Adm Master)
-- Referências: PRODUCT_SPEC.md (BR-015..BR-023) | ARCHITECTURE.md (ADR-009, ADR-011, ADR-012)
--
-- Regras críticas refletidas neste schema:
--   - Dois papéis: 'student' e 'admin_master' (protegido contra auto-escalada)
--   - Onboarding completo obrigatório (nome, celular/WhatsApp, endereço, nascimento)
--   - Legalização LGPD para menores (< 18 anos) em public.guardian_consents
--   - Controle de acesso separado do financeiro: tolerância máx. 10 dias atraso,
--     +1 ano pós-conclusão (platform_access_until) e override total pelo Adm Master
--   - Módulo Especial (Extra) liberado apenas após conclusão integral do curso principal
--   - Desconto por indicação 100% MANUAL pelo Adm Master (ZERO cálculo automático!):
--     v_referral_eligibility fornece apenas alertas de ganho/perda de 2 indicados ativos
-- =============================================================================

-- 1. Perfis completos de usuários (estende auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  role text not null default 'student'
    check (role in ('student', 'admin_master')),
  full_name text,
  phone text,
  has_whatsapp boolean not null default true,
  address_cep text,
  address_street text,
  address_number text,
  address_complement text,
  address_neighborhood text,
  address_city text,
  address_state varchar(2),
  birth_date date,
  is_minor boolean not null default false,
  profile_completed boolean not null default false,
  was_referred boolean not null default false,
  referred_by_user_id uuid references auth.users (id) on delete set null,
  referred_by_name text,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_profiles_role on public.profiles (role);
create index if not exists idx_profiles_referred_by on public.profiles (referred_by_user_id);

-- Helper central de autorização do Adm Master
create or replace function public.is_admin_master()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = (select auth.uid())
      and role = 'admin_master'
      and deleted_at is null
  );
$$;

revoke all on function public.is_admin_master() from public;
grant execute on function public.is_admin_master() to authenticated;

-- Trigger de proteção: impede que estudante altere seu próprio role ou deleted_at
create or replace function public.guard_profile_sensitive_columns()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is not null and not public.is_admin_master() then
    if new.role is distinct from old.role then
      raise exception 'Somente o Adm Master pode alterar o papel do usuário.';
    end if;
    if new.deleted_at is distinct from old.deleted_at then
      raise exception 'Somente o Adm Master pode arquivar ou restaurar perfis.';
    end if;
  end if;

  if new.birth_date is not null then
    new.is_minor := (age(current_date, new.birth_date) < interval '18 years');
  end if;

  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists trg_guard_profile_sensitive_columns on public.profiles;
create trigger trg_guard_profile_sensitive_columns
  before update on public.profiles
  for each row
  execute function public.guard_profile_sensitive_columns();

-- 2. Autorização de Responsável Legal para menores de 18 anos (BR-020 / LGPD Art. 14)
create table if not exists public.guardian_consents (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null unique references auth.users (id) on delete cascade,
  guardian_name text not null,
  guardian_cpf text not null,
  relationship text not null,
  guardian_whatsapp text not null,
  terms_version text not null default 'v2.0',
  accepted_at timestamptz not null default now(),
  evidence_metadata jsonb not null default '{}'::jsonb,
  verification_status text not null default 'pending'
    check (verification_status in ('pending', 'verified', 'rejected')),
  verified_by uuid references auth.users (id) on delete set null,
  verified_at timestamptz,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Turmas (cohorts — BR-016, BR-017)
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
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4. Evolução de invite_keys (vinculada a turma, papel, indicação e validade opcional)
alter table public.invite_keys
  add column if not exists cohort_id uuid references public.cohorts (id) on delete set null,
  add column if not exists target_role text not null default 'student'
    check (target_role in ('student', 'admin_master')),
  add column if not exists referred_by_user_id uuid references auth.users (id) on delete set null,
  add column if not exists expires_at timestamptz;

-- Atualiza RPC validate_invite_key para checar também expires_at
create or replace function public.validate_invite_key(p_key text)
returns boolean
language sql
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.invite_keys
    where key = upper(trim(p_key))
      and is_used = false
      and (expires_at is null or expires_at > now())
  );
$$;

-- Atualiza RPC consume_invite_key para consumir atomicamente e inicializar profile/enrollment
create or replace function public.consume_invite_key(p_key text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_invite record;
  v_uid uuid := auth.uid();
  v_email text;
begin
  if v_uid is null then
    return false;
  end if;

  update public.invite_keys
  set
    is_used = true,
    used_by = v_uid,
    used_at = now()
  where key = upper(trim(p_key))
    and is_used = false
    and (expires_at is null or expires_at > now())
  returning * into v_invite;

  if not found then
    return false;
  end if;

  select email into v_email from auth.users where id = v_uid;

  insert into public.profiles (
    id,
    email,
    role,
    was_referred,
    referred_by_user_id,
    profile_completed
  )
  values (
    v_uid,
    lower(coalesce(v_email, '')),
    coalesce(v_invite.target_role, 'student'),
    v_invite.referred_by_user_id is not null,
    v_invite.referred_by_user_id,
    v_invite.target_role = 'admin_master'
  )
  on conflict (id) do update
  set
    email = excluded.email,
    was_referred = coalesce(public.profiles.was_referred, excluded.was_referred),
    referred_by_user_id = coalesce(public.profiles.referred_by_user_id, excluded.referred_by_user_id),
    updated_at = now();

  if v_invite.cohort_id is not null and coalesce(v_invite.target_role, 'student') = 'student' then
    insert into public.enrollments (user_id, cohort_id)
    values (v_uid, v_invite.cohort_id)
    on conflict (user_id, cohort_id) do nothing;
  end if;

  return true;
end;
$$;

-- 5. Matrículas (acesso, pós-conclusão +1 ano, Módulo Especial e desconto 100% MANUAL)
create table if not exists public.enrollments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  cohort_id uuid not null references public.cohorts (id) on delete cascade,
  status text not null default 'active'
    check (status in ('active', 'completed', 'paused', 'cancelled')),
  access_status text not null default 'active'
    check (
      access_status in (
        'active',
        'grace_period',
        'blocked_overdue',
        'blocked_manual',
        'alumni_active',
        'expired_post_grad'
      )
    ),
  manual_access_override boolean not null default false,
  next_due_date date,
  completed_main_bootcamp boolean not null default false,
  completed_at timestamptz,
  platform_access_until timestamptz,
  has_extra_module boolean not null default false,
  extra_access_until timestamptz,
  -- BR-022 / ADR-009: aplicação e valor do desconto são 100% manuais pelo Adm Master
  applied_discount_cents integer not null default 0 check (applied_discount_cents >= 0),
  discount_notes text,
  discount_updated_by uuid references auth.users (id) on delete set null,
  discount_updated_at timestamptz,
  deleted_at timestamptz,
  enrolled_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, cohort_id)
);

create index if not exists idx_enrollments_user on public.enrollments (user_id);
create index if not exists idx_enrollments_cohort on public.enrollments (cohort_id);
create index if not exists idx_enrollments_access_status on public.enrollments (access_status);

-- 6. Mensalidades / Pagamentos (ADR-012 — cálculo real de atraso e MRR)
create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  enrollment_id uuid not null references public.enrollments (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  reference_month date not null,
  due_date date not null,
  base_amount_cents integer not null check (base_amount_cents >= 0),
  discount_cents integer not null default 0 check (discount_cents >= 0),
  final_amount_cents integer not null check (final_amount_cents >= 0),
  status text not null default 'pending'
    check (status in ('pending', 'paid', 'overdue', 'waived')),
  paid_at timestamptz,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (enrollment_id, reference_month)
);

create index if not exists idx_payments_user_due on public.payments (user_id, due_date);
create index if not exists idx_payments_status on public.payments (status);

-- 7. View de Alertas de Elegibilidade por Indicação (somente apoio visual ao Adm Master)
--    security_invoker = true garante respeito integral às políticas RLS (Postgres 15+).
--    NUNCA altera applied_discount_cents automaticamente (BR-022 / ADR-009).
create or replace view public.v_referral_eligibility
with (security_invoker = true) as
with referral_counts as (
  select
    p.referred_by_user_id as referrer_id,
    count(*) as total_referred,
    count(*) filter (
      where exists (
        select 1
        from public.enrollments e
        where e.user_id = p.id
          and e.status = 'active'
          and e.access_status in ('active', 'grace_period')
          and e.deleted_at is null
      )
      and p.deleted_at is null
    ) as active_referred_count
  from public.profiles p
  where p.referred_by_user_id is not null
  group by p.referred_by_user_id
)
select
  enr.id as enrollment_id,
  enr.user_id,
  prof.full_name,
  prof.email,
  coalesce(rc.total_referred, 0)::integer as total_referred,
  coalesce(rc.active_referred_count, 0)::integer as active_referred_count,
  (coalesce(rc.total_referred, 0) - coalesce(rc.active_referred_count, 0))::integer as inactive_referred_count,
  (coalesce(rc.active_referred_count, 0) / 2)::integer as eligible_batches,
  enr.applied_discount_cents,
  case
    when coalesce(rc.active_referred_count, 0) >= 2 and enr.applied_discount_cents = 0
      then 'eligible_needs_apply'
    when coalesce(rc.active_referred_count, 0) < 2 and enr.applied_discount_cents > 0
      then 'lost_eligibility_needs_review'
    else 'ok'
  end as alert_status
from public.enrollments enr
join public.profiles prof on prof.id = enr.user_id
left join referral_counts rc on rc.referrer_id = enr.user_id
where enr.deleted_at is null
  and prof.deleted_at is null;

revoke all on public.v_referral_eligibility from anon;
grant select on public.v_referral_eligibility to authenticated;

-- Índices adicionais em chaves estrangeiras para performance (Supabase Advisors)
create index if not exists idx_guardian_verified_by on public.guardian_consents (verified_by);
create index if not exists idx_invite_keys_cohort on public.invite_keys (cohort_id);
create index if not exists idx_invite_keys_referred_by on public.invite_keys (referred_by_user_id);
create index if not exists idx_invite_keys_used_by on public.invite_keys (used_by);
create index if not exists idx_enrollments_discount_by on public.enrollments (discount_updated_by);
create index if not exists idx_payments_enrollment on public.payments (enrollment_id);

-- =============================================================================
-- Row Level Security (RLS) — Isolamento Estrito (RNF-003, RNF-004)
-- =============================================================================

alter table public.profiles enable row level security;
alter table public.guardian_consents enable row level security;
alter table public.cohorts enable row level security;
alter table public.enrollments enable row level security;
alter table public.payments enable row level security;

-- invite_keys: leitura e gestão exclusivas do Adm Master (anon/student usam apenas RPCs)
drop policy if exists "invite_keys_admin_all" on public.invite_keys;
create policy "invite_keys_admin_all"
  on public.invite_keys for all
  to authenticated
  using (public.is_admin_master())
  with check (public.is_admin_master());

-- profiles
drop policy if exists "profiles_select_own_or_admin" on public.profiles;
create policy "profiles_select_own_or_admin"
  on public.profiles for select
  to authenticated
  using ((id = (select auth.uid()) and deleted_at is null) or public.is_admin_master());

drop policy if exists "profiles_insert_own_or_admin" on public.profiles;
create policy "profiles_insert_own_or_admin"
  on public.profiles for insert
  to authenticated
  with check ((id = (select auth.uid()) and role = 'student') or public.is_admin_master());

drop policy if exists "profiles_update_own_or_admin" on public.profiles;
create policy "profiles_update_own_or_admin"
  on public.profiles for update
  to authenticated
  using ((id = (select auth.uid()) and deleted_at is null) or public.is_admin_master())
  with check ((id = (select auth.uid()) and deleted_at is null) or public.is_admin_master());

drop policy if exists "profiles_delete_admin_only" on public.profiles;
create policy "profiles_delete_admin_only"
  on public.profiles for delete
  to authenticated
  using (public.is_admin_master());

-- guardian_consents (LGPD: apenas o próprio menor e o Adm Master)
drop policy if exists "guardian_select_own_or_admin" on public.guardian_consents;
create policy "guardian_select_own_or_admin"
  on public.guardian_consents for select
  to authenticated
  using (student_id = (select auth.uid()) or public.is_admin_master());

drop policy if exists "guardian_insert_own_or_admin" on public.guardian_consents;
create policy "guardian_insert_own_or_admin"
  on public.guardian_consents for insert
  to authenticated
  with check (
    (student_id = (select auth.uid()) and verification_status = 'pending')
    or public.is_admin_master()
  );

drop policy if exists "guardian_update_admin_only" on public.guardian_consents;
create policy "guardian_update_admin_only"
  on public.guardian_consents for update
  to authenticated
  using (public.is_admin_master())
  with check (public.is_admin_master());

drop policy if exists "guardian_delete_admin_only" on public.guardian_consents;
create policy "guardian_delete_admin_only"
  on public.guardian_consents for delete
  to authenticated
  using (public.is_admin_master());

-- cohorts
drop policy if exists "cohorts_select_enrolled_or_admin" on public.cohorts;
create policy "cohorts_select_enrolled_or_admin"
  on public.cohorts for select
  to authenticated
  using (
    public.is_admin_master()
    or (
      deleted_at is null
      and exists (
        select 1
        from public.enrollments e
        where e.cohort_id = cohorts.id
          and e.user_id = (select auth.uid())
          and e.deleted_at is null
      )
    )
  );

drop policy if exists "cohorts_admin_write" on public.cohorts;
drop policy if exists "cohorts_admin_insert" on public.cohorts;
create policy "cohorts_admin_insert"
  on public.cohorts for insert
  to authenticated
  with check (public.is_admin_master());

drop policy if exists "cohorts_admin_update" on public.cohorts;
create policy "cohorts_admin_update"
  on public.cohorts for update
  to authenticated
  using (public.is_admin_master())
  with check (public.is_admin_master());

drop policy if exists "cohorts_admin_delete" on public.cohorts;
create policy "cohorts_admin_delete"
  on public.cohorts for delete
  to authenticated
  using (public.is_admin_master());

-- enrollments (estudante somente leitura; escrita exclusiva Adm Master)
drop policy if exists "enrollments_select_own_or_admin" on public.enrollments;
create policy "enrollments_select_own_or_admin"
  on public.enrollments for select
  to authenticated
  using ((user_id = (select auth.uid()) and deleted_at is null) or public.is_admin_master());

drop policy if exists "enrollments_admin_write" on public.enrollments;
drop policy if exists "enrollments_admin_insert" on public.enrollments;
create policy "enrollments_admin_insert"
  on public.enrollments for insert
  to authenticated
  with check (public.is_admin_master());

drop policy if exists "enrollments_admin_update" on public.enrollments;
create policy "enrollments_admin_update"
  on public.enrollments for update
  to authenticated
  using (public.is_admin_master())
  with check (public.is_admin_master());

drop policy if exists "enrollments_admin_delete" on public.enrollments;
create policy "enrollments_admin_delete"
  on public.enrollments for delete
  to authenticated
  using (public.is_admin_master());

-- payments (estudante somente leitura das próprias parcelas; gestão exclusiva Adm Master)
drop policy if exists "payments_select_own_or_admin" on public.payments;
create policy "payments_select_own_or_admin"
  on public.payments for select
  to authenticated
  using (user_id = (select auth.uid()) or public.is_admin_master());

drop policy if exists "payments_admin_write" on public.payments;
drop policy if exists "payments_admin_insert" on public.payments;
create policy "payments_admin_insert"
  on public.payments for insert
  to authenticated
  with check (public.is_admin_master());

drop policy if exists "payments_admin_update" on public.payments;
create policy "payments_admin_update"
  on public.payments for update
  to authenticated
  using (public.is_admin_master())
  with check (public.is_admin_master());

drop policy if exists "payments_admin_delete" on public.payments;
create policy "payments_admin_delete"
  on public.payments for delete
  to authenticated
  using (public.is_admin_master());
