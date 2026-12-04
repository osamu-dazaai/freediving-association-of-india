-- =============================================================================
-- Profile pictures. Built 2026-12-04.
--
-- profiles.avatar_url has existed since the baseline but nothing could fill
-- it. Members now upload a photo from their profile page; an admin or
-- president can set or remove anyone's from Member Management.
--
-- Files live in a public `avatars` bucket at <user id>/avatar.webp (the
-- browser crops and resizes to a 512px square before upload). Public, because
-- the directory, buddy list and feed show pictures to everyone who can see
-- the profile; the URL itself reveals nothing beyond the user id, which
-- public_profiles() already returns.
--
-- Writes: a member only inside their own folder; admin / president anywhere.
-- Replacing a file is an upsert, which needs INSERT, SELECT and UPDATE.
--
-- Idempotent: safe to run again.
-- =============================================================================

BEGIN;

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('avatars', 'avatars', true, 2097152, ARRAY['image/webp', 'image/jpeg', 'image/png'])
ON CONFLICT (id) DO UPDATE
  SET public = EXCLUDED.public,
      file_size_limit = EXCLUDED.file_size_limit,
      allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS "avatars: owner or admin reads"   ON storage.objects;
DROP POLICY IF EXISTS "avatars: owner or admin uploads" ON storage.objects;
DROP POLICY IF EXISTS "avatars: owner or admin updates" ON storage.objects;
DROP POLICY IF EXISTS "avatars: owner or admin deletes" ON storage.objects;

CREATE POLICY "avatars: owner or admin reads" ON storage.objects
  FOR SELECT TO authenticated
  USING (bucket_id = 'avatars'
         AND ((storage.foldername(name))[1] = auth.uid()::text OR public.is_admin_or_president()));

CREATE POLICY "avatars: owner or admin uploads" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'avatars'
              AND ((storage.foldername(name))[1] = auth.uid()::text OR public.is_admin_or_president()));

CREATE POLICY "avatars: owner or admin updates" ON storage.objects
  FOR UPDATE TO authenticated
  USING (bucket_id = 'avatars'
         AND ((storage.foldername(name))[1] = auth.uid()::text OR public.is_admin_or_president()))
  WITH CHECK (bucket_id = 'avatars'
              AND ((storage.foldername(name))[1] = auth.uid()::text OR public.is_admin_or_president()));

CREATE POLICY "avatars: owner or admin deletes" ON storage.objects
  FOR DELETE TO authenticated
  USING (bucket_id = 'avatars'
         AND ((storage.foldername(name))[1] = auth.uid()::text OR public.is_admin_or_president()));

COMMIT;
