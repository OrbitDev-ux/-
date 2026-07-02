-- ============================================================
-- StudyHub — Supabase Storage 버킷 + 정책
--
-- 버킷 구조:
--   files/   : {user_id}/{file_id}-{safe_name}  (private, 25MB)
--   avatars/ : {user_id}/avatar.{ext}            (public,   5MB)
--
-- Idempotent: ON CONFLICT DO NOTHING + DROP POLICY IF EXISTS
-- ============================================================

-- 버킷 생성 (이미 있으면 무시)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  (
    'files',
    'files',
    false,
    26214400,   -- 25 MB (bytes)
    array[
      'application/pdf',
      'image/png',
      'image/jpeg',
      'image/webp',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'text/plain'
    ]
  ),
  (
    'avatars',
    'avatars',
    true,
    5242880,    -- 5 MB (bytes)
    array['image/png', 'image/jpeg', 'image/webp']
  )
on conflict (id) do nothing;

-- ──────────────────────────────────────────────────────────────
-- files 버킷 정책 (private)
-- ──────────────────────────────────────────────────────────────
drop policy if exists "files_storage_select_own" on storage.objects;
drop policy if exists "files_storage_insert_own" on storage.objects;
drop policy if exists "files_storage_delete_own" on storage.objects;

create policy "files_storage_select_own" on storage.objects
  for select using (
    bucket_id = 'files'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "files_storage_insert_own" on storage.objects
  for insert with check (
    bucket_id = 'files'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "files_storage_delete_own" on storage.objects
  for delete using (
    bucket_id = 'files'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- ──────────────────────────────────────────────────────────────
-- avatars 버킷 정책 (public read, private write)
-- ──────────────────────────────────────────────────────────────
drop policy if exists "avatars_storage_select_all"  on storage.objects;
drop policy if exists "avatars_storage_insert_own"  on storage.objects;
drop policy if exists "avatars_storage_update_own"  on storage.objects;
drop policy if exists "avatars_storage_delete_own"  on storage.objects;

create policy "avatars_storage_select_all" on storage.objects
  for select using (bucket_id = 'avatars');

create policy "avatars_storage_insert_own" on storage.objects
  for insert with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "avatars_storage_update_own" on storage.objects
  for update using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "avatars_storage_delete_own" on storage.objects
  for delete using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
