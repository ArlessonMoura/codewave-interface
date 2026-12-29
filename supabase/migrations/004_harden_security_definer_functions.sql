-- =============================================================================
-- Migration 004 (v2.0): Hardening de funções SECURITY DEFINER (Supabase Security Advisor)
-- Move funções auxiliares internas de RLS/trigger para o schema não-exposto `private`
-- e revoga EXECUTE de `anon` onde não é necessário (ex.: consume_invite_key).
-- =============================================================================

create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated;

-- 1. Helpers internos no schema privado (fora da Data API / PostgREST)
create or replace function private.is_admin_master()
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

revoke all on function private.is_admin_master() from public, anon;
grant execute on function private.is_admin_master() to authenticated;

create or replace function private.can_access_extra_module(p_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public, private
as $$
  select
    private.is_admin_master()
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

revoke all on function private.can_access_extra_module(uuid) from public, anon;
grant execute on function private.can_access_extra_module(uuid) to authenticated;

create or replace function private.guard_profile_sensitive_columns()
returns trigger
language plpgsql
security definer
set search_path = public, private
as $$
begin
  if auth.uid() is not null and not private.is_admin_master() then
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

revoke all on function private.guard_profile_sensitive_columns() from public, anon, authenticated;

-- 2. Reaponta trigger de profiles para private.guard_profile_sensitive_columns()
drop trigger if exists trg_guard_profile_sensitive_columns on public.profiles;
create trigger trg_guard_profile_sensitive_columns
  before update on public.profiles
  for each row
  execute function private.guard_profile_sensitive_columns();

-- 3. Reaponta políticas RLS para private.is_admin_master() e private.can_access_extra_module()
drop policy if exists "invite_keys_admin_all" on public.invite_keys;
create policy "invite_keys_admin_all"
  on public.invite_keys for all to authenticated
  using (private.is_admin_master()) with check (private.is_admin_master());

drop policy if exists "profiles_select_own_or_admin" on public.profiles;
create policy "profiles_select_own_or_admin"
  on public.profiles for select to authenticated
  using ((id = (select auth.uid()) and deleted_at is null) or private.is_admin_master());

drop policy if exists "profiles_insert_own_or_admin" on public.profiles;
create policy "profiles_insert_own_or_admin"
  on public.profiles for insert to authenticated
  with check ((id = (select auth.uid()) and role = 'student') or private.is_admin_master());

drop policy if exists "profiles_update_own_or_admin" on public.profiles;
create policy "profiles_update_own_or_admin"
  on public.profiles for update to authenticated
  using ((id = (select auth.uid()) and deleted_at is null) or private.is_admin_master())
  with check ((id = (select auth.uid()) and deleted_at is null) or private.is_admin_master());

drop policy if exists "profiles_delete_admin_only" on public.profiles;
create policy "profiles_delete_admin_only"
  on public.profiles for delete to authenticated
  using (private.is_admin_master());

drop policy if exists "guardian_select_own_or_admin" on public.guardian_consents;
create policy "guardian_select_own_or_admin"
  on public.guardian_consents for select to authenticated
  using (student_id = (select auth.uid()) or private.is_admin_master());

drop policy if exists "guardian_insert_own_or_admin" on public.guardian_consents;
create policy "guardian_insert_own_or_admin"
  on public.guardian_consents for insert to authenticated
  with check ((student_id = (select auth.uid()) and verification_status = 'pending') or private.is_admin_master());

drop policy if exists "guardian_update_admin_only" on public.guardian_consents;
create policy "guardian_update_admin_only"
  on public.guardian_consents for update to authenticated
  using (private.is_admin_master()) with check (private.is_admin_master());

drop policy if exists "guardian_delete_admin_only" on public.guardian_consents;
create policy "guardian_delete_admin_only"
  on public.guardian_consents for delete to authenticated
  using (private.is_admin_master());

drop policy if exists "cohorts_select_enrolled_or_admin" on public.cohorts;
create policy "cohorts_select_enrolled_or_admin"
  on public.cohorts for select to authenticated
  using (
    private.is_admin_master()
    or (
      deleted_at is null
      and exists (
        select 1 from public.enrollments e
        where e.cohort_id = cohorts.id
          and e.user_id = (select auth.uid())
          and e.deleted_at is null
      )
    )
  );

drop policy if exists "cohorts_admin_insert" on public.cohorts;
create policy "cohorts_admin_insert"
  on public.cohorts for insert to authenticated with check (private.is_admin_master());

drop policy if exists "cohorts_admin_update" on public.cohorts;
create policy "cohorts_admin_update"
  on public.cohorts for update to authenticated
  using (private.is_admin_master()) with check (private.is_admin_master());

drop policy if exists "cohorts_admin_delete" on public.cohorts;
create policy "cohorts_admin_delete"
  on public.cohorts for delete to authenticated using (private.is_admin_master());

drop policy if exists "enrollments_select_own_or_admin" on public.enrollments;
create policy "enrollments_select_own_or_admin"
  on public.enrollments for select to authenticated
  using ((user_id = (select auth.uid()) and deleted_at is null) or private.is_admin_master());

drop policy if exists "enrollments_admin_insert" on public.enrollments;
create policy "enrollments_admin_insert"
  on public.enrollments for insert to authenticated with check (private.is_admin_master());

drop policy if exists "enrollments_admin_update" on public.enrollments;
create policy "enrollments_admin_update"
  on public.enrollments for update to authenticated
  using (private.is_admin_master()) with check (private.is_admin_master());

drop policy if exists "enrollments_admin_delete" on public.enrollments;
create policy "enrollments_admin_delete"
  on public.enrollments for delete to authenticated using (private.is_admin_master());

drop policy if exists "payments_select_own_or_admin" on public.payments;
create policy "payments_select_own_or_admin"
  on public.payments for select to authenticated
  using (user_id = (select auth.uid()) or private.is_admin_master());

drop policy if exists "payments_admin_insert" on public.payments;
create policy "payments_admin_insert"
  on public.payments for insert to authenticated with check (private.is_admin_master());

drop policy if exists "payments_admin_update" on public.payments;
create policy "payments_admin_update"
  on public.payments for update to authenticated
  using (private.is_admin_master()) with check (private.is_admin_master());

drop policy if exists "payments_admin_delete" on public.payments;
create policy "payments_admin_delete"
  on public.payments for delete to authenticated using (private.is_admin_master());

drop policy if exists "tracks_select_published_or_admin" on public.tracks;
create policy "tracks_select_published_or_admin"
  on public.tracks for select to authenticated
  using ((status = 'published' and deleted_at is null) or private.is_admin_master());

drop policy if exists "tracks_admin_insert" on public.tracks;
create policy "tracks_admin_insert"
  on public.tracks for insert to authenticated with check (private.is_admin_master());

drop policy if exists "tracks_admin_update" on public.tracks;
create policy "tracks_admin_update"
  on public.tracks for update to authenticated
  using (private.is_admin_master()) with check (private.is_admin_master());

drop policy if exists "tracks_admin_delete" on public.tracks;
create policy "tracks_admin_delete"
  on public.tracks for delete to authenticated using (private.is_admin_master());

drop policy if exists "modules_select_published_or_admin" on public.modules;
create policy "modules_select_published_or_admin"
  on public.modules for select to authenticated
  using ((status = 'published' and deleted_at is null) or private.is_admin_master());

drop policy if exists "modules_admin_insert" on public.modules;
create policy "modules_admin_insert"
  on public.modules for insert to authenticated with check (private.is_admin_master());

drop policy if exists "modules_admin_update" on public.modules;
create policy "modules_admin_update"
  on public.modules for update to authenticated
  using (private.is_admin_master()) with check (private.is_admin_master());

drop policy if exists "modules_admin_delete" on public.modules;
create policy "modules_admin_delete"
  on public.modules for delete to authenticated using (private.is_admin_master());

drop policy if exists "lessons_select_authorized_or_admin" on public.lessons;
create policy "lessons_select_authorized_or_admin"
  on public.lessons for select to authenticated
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
          and (t.is_extra = false or private.can_access_extra_module((select auth.uid())))
      )
    )
  );

drop policy if exists "lessons_admin_insert" on public.lessons;
create policy "lessons_admin_insert"
  on public.lessons for insert to authenticated with check (private.is_admin_master());

drop policy if exists "lessons_admin_update" on public.lessons;
create policy "lessons_admin_update"
  on public.lessons for update to authenticated
  using (private.is_admin_master()) with check (private.is_admin_master());

drop policy if exists "lessons_admin_delete" on public.lessons;
create policy "lessons_admin_delete"
  on public.lessons for delete to authenticated using (private.is_admin_master());

drop policy if exists "lesson_progress_select_own_or_admin" on public.user_lesson_progress;
create policy "lesson_progress_select_own_or_admin"
  on public.user_lesson_progress for select to authenticated
  using (user_id = (select auth.uid()) or private.is_admin_master());

drop policy if exists "lesson_progress_insert_own_or_admin" on public.user_lesson_progress;
create policy "lesson_progress_insert_own_or_admin"
  on public.user_lesson_progress for insert to authenticated
  with check (user_id = (select auth.uid()) or private.is_admin_master());

drop policy if exists "lesson_progress_delete_own_or_admin" on public.user_lesson_progress;
create policy "lesson_progress_delete_own_or_admin"
  on public.user_lesson_progress for delete to authenticated
  using (user_id = (select auth.uid()) or private.is_admin_master());

drop policy if exists "submissions_select_own_or_admin" on public.project_submissions;
create policy "submissions_select_own_or_admin"
  on public.project_submissions for select to authenticated
  using (user_id = (select auth.uid()) or private.is_admin_master());

drop policy if exists "submissions_insert_own_or_admin" on public.project_submissions;
create policy "submissions_insert_own_or_admin"
  on public.project_submissions for insert to authenticated
  with check (user_id = (select auth.uid()) or private.is_admin_master());

drop policy if exists "submissions_update_own_or_admin" on public.project_submissions;
create policy "submissions_update_own_or_admin"
  on public.project_submissions for update to authenticated
  using (user_id = (select auth.uid()) or private.is_admin_master())
  with check (user_id = (select auth.uid()) or private.is_admin_master());

drop policy if exists "submissions_delete_admin_only" on public.project_submissions;
create policy "submissions_delete_admin_only"
  on public.project_submissions for delete to authenticated using (private.is_admin_master());

drop policy if exists "form_responses_own_or_admin" on public.lesson_form_responses;
create policy "form_responses_own_or_admin"
  on public.lesson_form_responses for all to authenticated
  using (user_id = (select auth.uid()) or private.is_admin_master())
  with check (user_id = (select auth.uid()) or private.is_admin_master());

drop policy if exists "audit_logs_select_admin" on public.admin_audit_logs;
create policy "audit_logs_select_admin"
  on public.admin_audit_logs for select to authenticated using (private.is_admin_master());

drop policy if exists "audit_logs_insert_admin" on public.admin_audit_logs;
create policy "audit_logs_insert_admin"
  on public.admin_audit_logs for insert to authenticated with check (private.is_admin_master());

drop policy if exists "lesson_media_admin_insert" on storage.objects;
create policy "lesson_media_admin_insert"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'lesson-media' and private.is_admin_master());

drop policy if exists "lesson_media_admin_update" on storage.objects;
create policy "lesson_media_admin_update"
  on storage.objects for update to authenticated
  using (bucket_id = 'lesson-media' and private.is_admin_master())
  with check (bucket_id = 'lesson-media' and private.is_admin_master());

drop policy if exists "lesson_media_admin_delete" on storage.objects;
create policy "lesson_media_admin_delete"
  on storage.objects for delete to authenticated
  using (bucket_id = 'lesson-media' and private.is_admin_master());

-- 4. Remove versões públicas redundantes e restringe consume_invite_key a authenticated
drop function if exists public.can_access_extra_module(uuid);
drop function if exists public.guard_profile_sensitive_columns();
drop function if exists public.is_admin_master();

revoke execute on function public.consume_invite_key(text) from public, anon;
grant execute on function public.consume_invite_key(text) to authenticated;

revoke execute on function public.validate_invite_key(text) from public;
grant execute on function public.validate_invite_key(text) to anon, authenticated;
