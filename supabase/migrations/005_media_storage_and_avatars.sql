-- =============================================================================
-- Migration 005 (v2.0): Avatar em profiles + Buckets Storage (avatars, track-icons)
-- =============================================================================

-- 1. Coluna de avatar para Estudantes e Adm Master
alter table public.profiles
  add column if not exists avatar_url text;

-- 2. Permite icon_url sem fallback hardcoded para /img/...
alter table public.tracks
  alter column icon_url set default '';

-- 3. Bucket público para ícones/imagens dos cards de trilhas (upload exclusivo Adm Master)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'track-icons',
  'track-icons',
  true,
  2097152,
  array['image/svg+xml', 'image/png', 'image/jpeg', 'image/webp']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "track_icons_public_select" on storage.objects;
create policy "track_icons_public_select"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'track-icons');

drop policy if exists "track_icons_admin_insert" on storage.objects;
create policy "track_icons_admin_insert"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'track-icons' and private.is_admin_master());

drop policy if exists "track_icons_admin_update" on storage.objects;
create policy "track_icons_admin_update"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'track-icons' and private.is_admin_master())
  with check (bucket_id = 'track-icons' and private.is_admin_master());

drop policy if exists "track_icons_admin_delete" on storage.objects;
create policy "track_icons_admin_delete"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'track-icons' and private.is_admin_master());

-- 4. Bucket público para Avatares (Estudante e Adm Master gerenciam apenas a própria pasta {uid}/)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'avatars',
  'avatars',
  true,
  2097152,
  array['image/png', 'image/jpeg', 'image/webp', 'image/gif']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "avatars_public_select" on storage.objects;
create policy "avatars_public_select"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'avatars');

drop policy if exists "avatars_own_or_admin_insert" on storage.objects;
create policy "avatars_own_or_admin_insert"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'avatars'
    and (
      (storage.foldername(name))[1] = (select auth.uid())::text
      or private.is_admin_master()
    )
  );

drop policy if exists "avatars_own_or_admin_update" on storage.objects;
create policy "avatars_own_or_admin_update"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'avatars'
    and (
      (storage.foldername(name))[1] = (select auth.uid())::text
      or private.is_admin_master()
    )
  )
  with check (
    bucket_id = 'avatars'
    and (
      (storage.foldername(name))[1] = (select auth.uid())::text
      or private.is_admin_master()
    )
  );

drop policy if exists "avatars_own_or_admin_delete" on storage.objects;
create policy "avatars_own_or_admin_delete"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'avatars'
    and (
      (storage.foldername(name))[1] = (select auth.uid())::text
      or private.is_admin_master()
    )
  );
