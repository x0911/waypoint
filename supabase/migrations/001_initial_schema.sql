-- =============================================================
-- Migration 001: Initial Schema
-- Waypoint — Collaborative Trip Planner
-- =============================================================
-- Applies the full data model from §6 of the development plan.
-- Enable extensions first, then create types, tables, indexes,
-- triggers, RLS policies, and Realtime config in dependency order.
-- =============================================================

-- ─── Extensions ───────────────────────────────────────────────
-- pgcrypto for gen_random_uuid() (may already be enabled)
create extension if not exists pgcrypto;

-- ─── Enum types ───────────────────────────────────────────────
create type trip_role as enum ('owner', 'editor', 'viewer');

-- ─── profiles ─────────────────────────────────────────────────
-- One row per Supabase Auth user. Created via trigger on auth.users.
create table profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  display_name text not null,
  avatar_url  text,
  created_at  timestamptz not null default now()
);
comment on table profiles is
  'Public profile data for each authenticated user. Mirrors auth.users.id.';

-- ─── trips ────────────────────────────────────────────────────
create table trips (
  id                uuid primary key default gen_random_uuid(),
  owner_id          uuid not null references profiles(id) on delete cascade,
  title             text not null,
  description       text,
  cover_image_url   text,
  start_date        date,
  end_date          date,
  budget_currency   text not null default 'USD',
  is_public         boolean not null default false,
  share_slug        text unique,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);
comment on table trips is
  'Top-level trip records. Each trip is owned by one user and can have collaborators.';
comment on column trips.share_slug is
  'URL-safe slug for the public read-only itinerary link (e.g. /t/paris-2025).';
comment on column trips.is_public is
  'When true, the trip is accessible to unauthenticated users via share_slug.';

-- Auto-update updated_at on every trips row change
create or replace function update_updated_at_column()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger trips_updated_at
  before update on trips
  for each row execute function update_updated_at_column();

-- ─── trip_collaborators ────────────────────────────────────────
-- Tracks who can access each trip and in what role.
-- user_id is null for pending invites (invited by email, not yet accepted).
create table trip_collaborators (
  id            uuid primary key default gen_random_uuid(),
  trip_id       uuid not null references trips(id) on delete cascade,
  user_id       uuid references profiles(id) on delete cascade,
  invited_email text,
  role          trip_role not null default 'editor',
  accepted_at   timestamptz,
  created_at    timestamptz not null default now(),
  -- At least one of user_id or invited_email must be present
  constraint chk_trip_collaborators_user_or_email
    check (user_id is not null or invited_email is not null)
);
comment on table trip_collaborators is
  'Maps users (or pending invite emails) to trips with a role. Viewer = read-only.';
comment on column trip_collaborators.accepted_at is
  'Null until the invited user accepts. Null rows are pending invites.';

-- Enforce "one row per (trip, user)" and "one row per (trip, invited_email)"
-- separately, since PRIMARY KEY/UNIQUE constraints cannot contain expressions.
create unique index idx_trip_collaborators_trip_user
  on trip_collaborators (trip_id, user_id)
  where user_id is not null;

create unique index idx_trip_collaborators_trip_email
  on trip_collaborators (trip_id, invited_email)
  where invited_email is not null;

-- ─── days ─────────────────────────────────────────────────────
-- Each trip has an ordered list of days (may or may not have a calendar date).
create table days (
  id          uuid primary key default gen_random_uuid(),
  trip_id     uuid not null references trips(id) on delete cascade,
  date        date,
  day_index   int not null,
  notes       text,
  created_at  timestamptz not null default now()
);
comment on table days is
  'An ordered day within a trip. day_index determines display order.';

create index idx_days_trip_id on days(trip_id);
create index idx_days_trip_day_index on days(trip_id, day_index);

-- ─── activities ───────────────────────────────────────────────
-- Individual activities within a day. Supports geo-coordinates for map pins.
create table activities (
  id              uuid primary key default gen_random_uuid(),
  day_id          uuid not null references days(id) on delete cascade,
  trip_id         uuid not null references trips(id) on delete cascade,
  title           text not null,
  description     text,
  location_name   text,
  lat             double precision,
  lng             double precision,
  start_time      time,
  end_time        time,
  cost_amount     numeric(10,2),
  cost_currency   text,
  category        text,
  photo_url       text,
  order_index     int not null default 0,
  -- last-write-wins conflict tracking (see §2 of the dev plan)
  updated_by      uuid references profiles(id),
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);
comment on table activities is
  'A single activity (stop, meal, attraction) within a day. updated_by tracks
   the last user to write, enabling the "updated by X" toast in the UI.';
comment on column activities.order_index is
  'Display order within the day. Reordering via drag-and-drop updates this.';
comment on column activities.updated_by is
  'Profile ID of the last user to modify this row. Used for last-write-wins toasts.';

create index idx_activities_day_id on activities(day_id);
create index idx_activities_trip_id on activities(trip_id);
create index idx_activities_trip_order on activities(trip_id, day_id, order_index);

-- Auto-update updated_at
create trigger activities_updated_at
  before update on activities
  for each row execute function update_updated_at_column();

-- ─── Auto-create profile on signup ────────────────────────────
-- When a user signs up via Supabase Auth, create their profile row.
create or replace function handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into public.profiles (id, display_name, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'display_name', split_part(new.email, '@', 1)),
    new.raw_user_meta_data->>'avatar_url'
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();

-- ─── RLS: Enable on all tables ────────────────────────────────
alter table profiles enable row level security;
alter table trips enable row level security;
alter table trip_collaborators enable row level security;
alter table days enable row level security;
alter table activities enable row level security;

-- ─── Helper function: is the current user an accepted collaborator? ─
-- Returns true if auth.uid() is the owner OR an accepted collaborator on trip_id.
-- Used across multiple RLS policies to keep them DRY.
create or replace function is_trip_member(trip_id uuid)
returns boolean language sql security definer stable as $$
  select exists (
    select 1 from trips t
    where t.id = trip_id and t.owner_id = auth.uid()
  )
  or exists (
    select 1 from trip_collaborators tc
    where tc.trip_id = trip_id
      and tc.user_id = auth.uid()
      and tc.accepted_at is not null
  );
$$;

-- Helper: can the current user write to this trip?
-- Owners and editors can write; viewers cannot.
create or replace function can_write_trip(trip_id uuid)
returns boolean language sql security definer stable as $$
  select exists (
    select 1 from trips t
    where t.id = trip_id and t.owner_id = auth.uid()
  )
  or exists (
    select 1 from trip_collaborators tc
    where tc.trip_id = trip_id
      and tc.user_id = auth.uid()
      and tc.accepted_at is not null
      and tc.role in ('owner', 'editor')
  );
$$;

-- ─── RLS Policies: profiles ────────────────────────────────────

-- Anyone authenticated can read any profile (for avatar/name display)
create policy "profiles: authenticated read"
  on profiles for select
  to authenticated
  using (true);

-- Users can only update their own profile
create policy "profiles: own update"
  on profiles for update
  to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

-- ─── RLS Policies: trips ───────────────────────────────────────

-- Members (owner + accepted collaborators) can see the trip
create policy "trips: members can select"
  on trips for select
  to authenticated
  using (is_trip_member(id));

-- Public trips are readable by anyone (including unauthenticated via publishable key)
create policy "trips: public select when is_public"
  on trips for select
  using (is_public = true);

-- Only the owner can create trips (owner_id must match their uid)
create policy "trips: owner insert"
  on trips for insert
  to authenticated
  with check (owner_id = auth.uid());

-- Owner and editors can update the trip metadata
create policy "trips: members update"
  on trips for update
  to authenticated
  using (can_write_trip(id))
  with check (can_write_trip(id));

-- Only the owner can delete a trip
create policy "trips: owner delete"
  on trips for delete
  to authenticated
  using (owner_id = auth.uid());

-- ─── RLS Policies: trip_collaborators ─────────────────────────

-- Members can see who else is on the trip
create policy "trip_collaborators: members can select"
  on trip_collaborators for select
  to authenticated
  using (is_trip_member(trip_id));

-- Cascades from trips.is_public: public trip viewers can see collaborator list
create policy "trip_collaborators: public select via public trip"
  on trip_collaborators for select
  using (
    exists (
      select 1 from trips t
      where t.id = trip_id and t.is_public = true
    )
  );

-- Only trip owners can invite collaborators
create policy "trip_collaborators: owner insert"
  on trip_collaborators for insert
  to authenticated
  with check (
    exists (
      select 1 from trips t
      where t.id = trip_id and t.owner_id = auth.uid()
    )
  );

-- Owners can update roles; invited users can accept their own invite
create policy "trip_collaborators: owner update or self accept"
  on trip_collaborators for update
  to authenticated
  using (
    exists (
      select 1 from trips t
      where t.id = trip_id and t.owner_id = auth.uid()
    )
    or user_id = auth.uid()
  )
  with check (
    exists (
      select 1 from trips t
      where t.id = trip_id and t.owner_id = auth.uid()
    )
    or user_id = auth.uid()
  );

-- Only trip owners can remove collaborators
create policy "trip_collaborators: owner delete"
  on trip_collaborators for delete
  to authenticated
  using (
    exists (
      select 1 from trips t
      where t.id = trip_id and t.owner_id = auth.uid()
    )
  );

-- ─── RLS Policies: days ───────────────────────────────────────

-- Members can read days
create policy "days: members can select"
  on days for select
  to authenticated
  using (is_trip_member(trip_id));

-- Public trip days are readable by anyone
create policy "days: public select via public trip"
  on days for select
  using (
    exists (
      select 1 from trips t
      where t.id = trip_id and t.is_public = true
    )
  );

-- Editors and owners can create days
create policy "days: editors can insert"
  on days for insert
  to authenticated
  with check (can_write_trip(trip_id));

-- Editors and owners can update days
create policy "days: editors can update"
  on days for update
  to authenticated
  using (can_write_trip(trip_id))
  with check (can_write_trip(trip_id));

-- Editors and owners can delete days
create policy "days: editors can delete"
  on days for delete
  to authenticated
  using (can_write_trip(trip_id));

-- ─── RLS Policies: activities ─────────────────────────────────

-- Members can read activities
create policy "activities: members can select"
  on activities for select
  to authenticated
  using (is_trip_member(trip_id));

-- Public trip activities are readable by anyone
create policy "activities: public select via public trip"
  on activities for select
  using (
    exists (
      select 1 from trips t
      where t.id = trip_id and t.is_public = true
    )
  );

-- Editors and owners can create activities
create policy "activities: editors can insert"
  on activities for insert
  to authenticated
  with check (can_write_trip(trip_id));

-- Editors and owners can update activities
create policy "activities: editors can update"
  on activities for update
  to authenticated
  using (can_write_trip(trip_id))
  with check (can_write_trip(trip_id));

-- Editors and owners can delete activities
create policy "activities: editors can delete"
  on activities for delete
  to authenticated
  using (can_write_trip(trip_id));

-- ─── Realtime ─────────────────────────────────────────────────
-- Enable Postgres Changes replication on the tables used for real-time
-- collaborative editing (Phase 8). Storage policy set via dashboard.
-- Run these in the Supabase dashboard SQL editor or via CLI:
--   alter publication supabase_realtime add table activities;
--   alter publication supabase_realtime add table days;
-- (These cannot run in a migration file that's applied via supabase db push
--  because the publication already exists — use the dashboard instead.)
