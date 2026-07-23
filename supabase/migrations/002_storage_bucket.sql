-- =============================================================
-- Migration 002: Storage Bucket — trip-photos
-- =============================================================
-- Creates the `trip-photos` bucket for activity/cover-image uploads.
-- Access model:
--   READ:  public (bucket is public-read so URLs can be embedded anywhere)
--   WRITE: authenticated users who are accepted collaborators on the trip
--
-- NOTE: Storage policies reference trip_collaborators, so this migration
-- must run AFTER 001_initial_schema.sql.
-- =============================================================

-- Create the bucket if it doesn't already exist.
-- In a real Supabase project, this is done via the dashboard or CLI:
--   supabase storage create trip-photos --public
-- The SQL below is for documentation and CLI-driven seeding.
-- (Supabase CLI `supabase db push` will skip this in local dev if the
--  bucket already exists; it's idempotent.)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'trip-photos',
  'trip-photos',
  true,        -- public-read: image URLs can be embedded in OG tags, public itineraries
  5242880,     -- 5 MB max per file
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- ─── Storage RLS ─────────────────────────────────────────────
-- Enable RLS on storage objects (Supabase enables this by default;
-- these policies add our trip-specific access control layer.)

-- Anyone can read trip photos (bucket is public-read, but explicit policy for safety)
create policy "trip-photos: public read"
  on storage.objects for select
  using (bucket_id = 'trip-photos');

-- Authenticated collaborators can upload photos.
-- Path convention: trip-photos/<tripId>/<filename>
-- We extract the trip_id from the object path and verify membership.
create policy "trip-photos: collaborators can upload"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'trip-photos'
    and (
      -- Owner check: trips.owner_id = auth.uid()
      exists (
        select 1 from public.trips t
        where t.id::text = (string_to_array(name, '/'))[1]
          and t.owner_id = auth.uid()
      )
      or
      -- Collaborator check: accepted editor or owner role
      exists (
        select 1 from public.trip_collaborators tc
        where tc.trip_id::text = (string_to_array(name, '/'))[1]
          and tc.user_id = auth.uid()
          and tc.accepted_at is not null
          and tc.role in ('owner', 'editor')
      )
    )
  );

-- Collaborators can update (replace) their own uploads
create policy "trip-photos: collaborators can update"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'trip-photos'
    and (
      exists (
        select 1 from public.trips t
        where t.id::text = (string_to_array(name, '/'))[1]
          and t.owner_id = auth.uid()
      )
      or
      exists (
        select 1 from public.trip_collaborators tc
        where tc.trip_id::text = (string_to_array(name, '/'))[1]
          and tc.user_id = auth.uid()
          and tc.accepted_at is not null
          and tc.role in ('owner', 'editor')
      )
    )
  );

-- Only owners can delete trip photos (to prevent collaborators nuking shared assets)
create policy "trip-photos: owners can delete"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'trip-photos'
    and exists (
      select 1 from public.trips t
      where t.id::text = (string_to_array(name, '/'))[1]
        and t.owner_id = auth.uid()
    )
  );
