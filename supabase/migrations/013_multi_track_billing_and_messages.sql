-- =============================================================================
-- Migration 013: Multi-Trilha Financeira (Pacotes/Combos + Bloqueio Individual),
-- Metadados Comerciais de Trilhas, RLS de Aulas por Trilha e Mensagens Diretas
-- =============================================================================

-- 1. Metadados comerciais opcionais na tabela public.journeys (vitrine /trilhas)
alter table public.journeys
  add column if not exists level_label text not null default 'Full Stack',
  add column if not exists monthly_price_cents integer not null default 17000
    check (monthly_price_cents >= 0),
  add column if not exists prerequisites text not null default '';

update public.journeys
set
  level_label = 'Do zero ao Full Stack',
  monthly_price_cents = 17000,
  prerequisites = 'Sem pré-requisitos — comece do terminal ao deploy.',
  updated_at = now()
where slug = 'bootcamp-full-stack';

-- 2. Pacotes / Combos Financeiros (pagamento consolidado com bloqueio individual por matrícula)
create table if not exists public.billing_bundles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  base_total_cents integer not null default 0 check (base_total_cents >= 0),
  discount_cents integer not null default 0 check (discount_cents >= 0),
  final_amount_cents integer not null default 0 check (final_amount_cents >= 0),
  due_day integer not null default 10 check (due_day between 1 and 28),
  status text not null default 'active'
    check (status in ('active', 'paused', 'cancelled')),
  notes text,
  created_by uuid references auth.users (id) on delete set null,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_billing_bundles_user
  on public.billing_bundles (user_id);
create index if not exists idx_billing_bundles_created_by
  on public.billing_bundles (created_by);

alter table public.enrollments
  add column if not exists bundle_id uuid references public.billing_bundles (id) on delete set null;

create index if not exists idx_enrollments_bundle_id
  on public.enrollments (bundle_id);

alter table public.payments
  add column if not exists bundle_id uuid references public.billing_bundles (id) on delete set null;

create index if not exists idx_payments_bundle_id
  on public.payments (bundle_id);

create table if not exists public.payment_allocations (
  id uuid primary key default gen_random_uuid(),
  payment_id uuid not null references public.payments (id) on delete cascade,
  enrollment_id uuid not null references public.enrollments (id) on delete cascade,
  allocated_cents integer not null default 0 check (allocated_cents >= 0),
  status text not null default 'pending'
    check (status in ('pending', 'paid', 'overdue', 'waived')),
  created_at timestamptz not null default now(),
  unique (payment_id, enrollment_id)
);

create index if not exists idx_payment_allocations_payment
  on public.payment_allocations (payment_id);
create index if not exists idx_payment_allocations_enrollment
  on public.payment_allocations (enrollment_id);

-- 3. Mensagens Diretas do Adm Master para um Aluno Específico (além das mensagens de turma)
create table if not exists public.student_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  cohort_id uuid references public.cohorts (id) on delete set null,
  kind text not null default 'notice'
    check (kind in ('notice', 'mission', 'alert')),
  title text not null,
  body text not null default '',
  action_label text,
  action_url text,
  is_read boolean not null default false,
  read_at timestamptz,
  is_active boolean not null default true,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_student_messages_user_active
  on public.student_messages (user_id, is_active, created_at desc);
create index if not exists idx_student_messages_cohort
  on public.student_messages (cohort_id);
create index if not exists idx_student_messages_created_by
  on public.student_messages (created_by);

-- Trigger: estudante só pode alterar is_read/read_at em suas próprias mensagens diretas
create or replace function private.guard_student_message_update()
returns trigger
language plpgsql
security definer
set search_path = public, private
as $$
begin
  if auth.uid() is not null and not private.is_admin_master() then
    if new.user_id is distinct from old.user_id
       or new.cohort_id is distinct from old.cohort_id
       or new.kind is distinct from old.kind
       or new.title is distinct from old.title
       or new.body is distinct from old.body
       or new.action_label is distinct from old.action_label
       or new.action_url is distinct from old.action_url
       or new.is_active is distinct from old.is_active
       or new.created_by is distinct from old.created_by then
      raise exception 'Estudantes podem apenas marcar mensagens diretas como lidas.';
    end if;
    if new.is_read = true and old.is_read = false and new.read_at is null then
      new.read_at := now();
    end if;
  end if;

  new.updated_at := now();
  return new;
end;
$$;

revoke all on function private.guard_student_message_update() from public;

drop trigger if exists trg_guard_student_message_update on public.student_messages;
create trigger trg_guard_student_message_update
  before update on public.student_messages
  for each row
  execute function private.guard_student_message_update();

-- 4. Helper de acesso individual por Trilha (journey_id) no schema private
create or replace function private.can_access_journey(
  p_user_id uuid,
  p_journey_id uuid,
  p_is_extra boolean default false
)
returns boolean
language sql
stable
security definer
set search_path = public, private
as $$
  select exists (
    select 1
    from public.enrollments e
    join public.cohorts c on c.id = e.cohort_id
    where e.user_id = p_user_id
      and e.deleted_at is null
      and c.deleted_at is null
      and c.journey_id = p_journey_id
      and e.status in ('active', 'completed')
      and (
        e.manual_access_override = true
        or (
          e.access_status not in ('blocked_overdue', 'blocked_manual', 'expired_post_grad')
          and (e.next_due_date is null or current_date <= e.next_due_date + 10)
          and (
            e.completed_main_bootcamp = false
            or e.platform_access_until is null
            or now() <= e.platform_access_until
          )
        )
      )
      and (
        p_is_extra = false
        or (e.completed_main_bootcamp = true and e.has_extra_module = true)
      )
  );
$$;

revoke all on function private.can_access_journey(uuid, uuid, boolean) from public;
grant execute on function private.can_access_journey(uuid, uuid, boolean) to authenticated;

-- Atualiza política SELECT de public.lessons para exigir matrícula ativa naquela Trilha (journey_id)
drop policy if exists "lessons_select_authorized_or_admin" on public.lessons;
create policy "lessons_select_authorized_or_admin"
  on public.lessons
  for select
  to authenticated
  using (
    private.is_admin_master()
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
          and private.can_access_journey((select auth.uid()), t.journey_id, t.is_extra)
      )
    )
  );

-- 5. RLS estrito nas novas tabelas
alter table public.billing_bundles enable row level security;
alter table public.payment_allocations enable row level security;
alter table public.student_messages enable row level security;

grant select, insert, update, delete on public.billing_bundles to authenticated;
grant select, insert, update, delete on public.payment_allocations to authenticated;
grant select, insert, update, delete on public.student_messages to authenticated;

-- billing_bundles
drop policy if exists "billing_bundles_select_own_or_admin" on public.billing_bundles;
create policy "billing_bundles_select_own_or_admin"
  on public.billing_bundles for select
  to authenticated
  using (
    ((user_id = (select auth.uid())) and deleted_at is null)
    or private.is_admin_master()
  );

drop policy if exists "billing_bundles_admin_insert" on public.billing_bundles;
create policy "billing_bundles_admin_insert"
  on public.billing_bundles for insert
  to authenticated
  with check (private.is_admin_master());

drop policy if exists "billing_bundles_admin_update" on public.billing_bundles;
create policy "billing_bundles_admin_update"
  on public.billing_bundles for update
  to authenticated
  using (private.is_admin_master())
  with check (private.is_admin_master());

drop policy if exists "billing_bundles_admin_delete" on public.billing_bundles;
create policy "billing_bundles_admin_delete"
  on public.billing_bundles for delete
  to authenticated
  using (private.is_admin_master());

-- payment_allocations
drop policy if exists "payment_allocations_select_own_or_admin" on public.payment_allocations;
create policy "payment_allocations_select_own_or_admin"
  on public.payment_allocations for select
  to authenticated
  using (
    private.is_admin_master()
    or exists (
      select 1
      from public.enrollments e
      where e.id = payment_allocations.enrollment_id
        and e.user_id = (select auth.uid())
        and e.deleted_at is null
    )
  );

drop policy if exists "payment_allocations_admin_insert" on public.payment_allocations;
create policy "payment_allocations_admin_insert"
  on public.payment_allocations for insert
  to authenticated
  with check (private.is_admin_master());

drop policy if exists "payment_allocations_admin_update" on public.payment_allocations;
create policy "payment_allocations_admin_update"
  on public.payment_allocations for update
  to authenticated
  using (private.is_admin_master())
  with check (private.is_admin_master());

drop policy if exists "payment_allocations_admin_delete" on public.payment_allocations;
create policy "payment_allocations_admin_delete"
  on public.payment_allocations for delete
  to authenticated
  using (private.is_admin_master());

-- student_messages
drop policy if exists "student_messages_select_own_or_admin" on public.student_messages;
create policy "student_messages_select_own_or_admin"
  on public.student_messages for select
  to authenticated
  using (
    ((user_id = (select auth.uid())) and is_active = true)
    or private.is_admin_master()
  );

drop policy if exists "student_messages_admin_insert" on public.student_messages;
create policy "student_messages_admin_insert"
  on public.student_messages for insert
  to authenticated
  with check (private.is_admin_master());

drop policy if exists "student_messages_update_own_read_or_admin" on public.student_messages;
create policy "student_messages_update_own_read_or_admin"
  on public.student_messages for update
  to authenticated
  using (
    ((user_id = (select auth.uid())) and is_active = true)
    or private.is_admin_master()
  )
  with check (
    ((user_id = (select auth.uid())) and is_active = true)
    or private.is_admin_master()
  );

drop policy if exists "student_messages_admin_delete" on public.student_messages;
create policy "student_messages_admin_delete"
  on public.student_messages for delete
  to authenticated
  using (private.is_admin_master());
