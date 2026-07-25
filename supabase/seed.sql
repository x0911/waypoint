-- =============================================================
-- Waypoint — Seed Data
-- =============================================================
-- Populates the database with:
-- 1. A "Demo Guest" auth user (known credentials for 1-click demo login)
-- 2. 2 sample trips with realistic days/activities
-- 3. One trip with a public share slug already set
--
-- Run this after applying migrations:
--   supabase db reset (applies migrations + seed)
--   OR: supabase db seed (seed only)
--
-- IMPORTANT: The demo guest credentials are intentionally public.
-- They exist solely for the portfolio demo. Real user data is protected by RLS.
-- =============================================================

-- ─── 1. Demo Guest User ───────────────────────────────────────
-- We insert directly into auth.users (admin-only operation, runs via Supabase CLI seed)
-- Password: demo1234  (intentionally weak — public demo account)
do $$
declare
  demo_user_id uuid := '00000000-0000-0000-0000-000000000001';
  alice_id     uuid := '00000000-0000-0000-0000-000000000002';
begin

-- ─── Insert auth users (Supabase CLI seed runs as service role) ───
insert into auth.users (
  id, instance_id, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, role, aud, created_at, updated_at,
  confirmation_token, email_change, email_change_token_new, recovery_token
) values
(
  demo_user_id, '00000000-0000-0000-0000-000000000000', 'demo@waypoint.app',
  crypt('demo1234', gen_salt('bf')), now(),
  '{"provider":"email","providers":["email"]}', '{"display_name":"Demo Guest"}',
  'authenticated', 'authenticated', now(), now(),
  '', '', '', ''
),
(
  alice_id, '00000000-0000-0000-0000-000000000000', 'alice@waypoint.app',
  crypt('alice1234', gen_salt('bf')), now(),
  '{"provider":"email","providers":["email"]}', '{"display_name":"Alice Chen"}',
  'authenticated', 'authenticated', now(), now(),
  '', '', '', ''
)
on conflict (id) do nothing;

-- Add matching identities so email-based auth flows have what they expect
insert into auth.identities (id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at)
values
  (gen_random_uuid(), demo_user_id, jsonb_build_object('sub', demo_user_id::text, 'email', 'demo@waypoint.app'), 'email', demo_user_id::text, now(), now(), now()),
  (gen_random_uuid(), alice_id, jsonb_build_object('sub', alice_id::text, 'email', 'alice@waypoint.app'), 'email', alice_id::text, now(), now(), now())
on conflict do nothing;

-- Profiles are auto-created by the trigger, but seed them here too for robustness
insert into profiles (id, display_name, avatar_url) values
(
  demo_user_id,
  'Demo Guest',
  null
),
(
  alice_id,
  'Alice Chen',
  null
)
on conflict (id) do update set
  display_name = excluded.display_name;

-- ─── 2. Trip 1: Tokyo Highlights (public, 3 days) ─────────────
declare
  tokyo_trip_id  uuid := gen_random_uuid();
  day1_id        uuid := gen_random_uuid();
  day2_id        uuid := gen_random_uuid();
  day3_id        uuid := gen_random_uuid();
begin

insert into trips (
  id, owner_id, title, description, start_date, end_date,
  budget_currency, is_public, share_slug
) values (
  tokyo_trip_id,
  demo_user_id,
  'Tokyo Highlights',
  'A 3-day whirlwind tour of Tokyo — temples, ramen, and cherry blossoms.',
  '2025-04-01', '2025-04-03',
  'JPY',
  true,
  'tokyo-highlights-2025'
);

-- Add Alice as collaborator (editor)
insert into trip_collaborators (trip_id, user_id, role, accepted_at)
values (tokyo_trip_id, alice_id, 'editor', now());

-- Days
insert into days (id, trip_id, date, day_index, notes) values
(day1_id, tokyo_trip_id, '2025-04-01', 0, 'Arrive, Senso-ji, Akihabara'),
(day2_id, tokyo_trip_id, '2025-04-02', 1, 'Shibuya, Harajuku, Shinjuku'),
(day3_id, tokyo_trip_id, '2025-04-03', 2, 'TeamLab, Odaiba, departure');

-- Day 1 Activities
insert into activities (day_id, trip_id, title, location_name, lat, lng, start_time, cost_amount, cost_currency, category, order_index) values
(day1_id, tokyo_trip_id, 'Land at Narita Airport', 'Narita International Airport', 35.7720, 140.3929, '10:00', 0, 'JPY', 'transport', 0),
(day1_id, tokyo_trip_id, 'Check in: Asakusa Hostel', 'Asakusa, Tokyo', 35.7121, 139.7969, '14:00', 5200, 'JPY', 'accommodation', 1),
(day1_id, tokyo_trip_id, 'Senso-ji Temple', 'Senso-ji, 2-3-1 Asakusa, Taito', 35.7148, 139.7967, '15:30', 0, 'JPY', 'sightseeing', 2),
(day1_id, tokyo_trip_id, 'Ramen at Ichiran', 'Ichiran Asakusa', 35.7140, 139.7980, '18:30', 1200, 'JPY', 'food', 3),
(day1_id, tokyo_trip_id, 'Akihabara night walk', 'Akihabara Electric Town', 35.6984, 139.7731, '20:00', 0, 'JPY', 'entertainment', 4);

-- Day 2 Activities
insert into activities (day_id, trip_id, title, location_name, lat, lng, start_time, cost_amount, cost_currency, category, order_index) values
(day2_id, tokyo_trip_id, 'Shibuya Crossing', 'Shibuya Scramble Crossing', 35.6595, 139.7004, '09:00', 0, 'JPY', 'sightseeing', 0),
(day2_id, tokyo_trip_id, 'Harajuku Takeshita Street', 'Takeshita Street, Harajuku', 35.6699, 139.7054, '10:30', 800, 'JPY', 'shopping', 1),
(day2_id, tokyo_trip_id, 'Meiji Shrine', 'Meiji Jingu, Yoyogi', 35.6764, 139.6993, '12:00', 0, 'JPY', 'sightseeing', 2),
(day2_id, tokyo_trip_id, 'Sushi at Tsukiji Outer Market', 'Tsukiji Outer Market', 35.6655, 139.7707, '14:00', 3000, 'JPY', 'food', 3),
(day2_id, tokyo_trip_id, 'Shinjuku at night', 'Shinjuku, Tokyo', 35.6896, 139.6921, '19:00', 0, 'JPY', 'entertainment', 4);

-- Day 3 Activities
insert into activities (day_id, trip_id, title, location_name, lat, lng, start_time, cost_amount, cost_currency, category, order_index) values
(day3_id, tokyo_trip_id, 'TeamLab Borderless', 'Azabudai Hills, Minato', 35.6571, 139.7387, '10:00', 3200, 'JPY', 'entertainment', 0),
(day3_id, tokyo_trip_id, 'Lunch at Odaiba', 'Odaiba, Tokyo', 35.6270, 139.7756, '13:00', 1500, 'JPY', 'food', 1),
(day3_id, tokyo_trip_id, 'Depart Haneda Airport', 'Haneda Airport', 35.5494, 139.7798, '17:00', 0, 'JPY', 'transport', 2);

end;

-- ─── 3. Trip 2: European Summer (private, work-in-progress) ───
declare
  europe_trip_id uuid := gen_random_uuid();
  eu_day1_id     uuid := gen_random_uuid();
  eu_day2_id     uuid := gen_random_uuid();
begin

insert into trips (
  id, owner_id, title, description, start_date, end_date,
  budget_currency, is_public, share_slug
) values (
  europe_trip_id,
  demo_user_id,
  'European Summer 2025',
  'Amsterdam, Paris, and Barcelona — 10 days across Western Europe.',
  '2025-07-10', '2025-07-20',
  'EUR',
  false,
  null
);

insert into days (id, trip_id, date, day_index, notes) values
(eu_day1_id, europe_trip_id, '2025-07-10', 0, 'Amsterdam arrival — canals and Anne Frank House'),
(eu_day2_id, europe_trip_id, '2025-07-11', 1, 'Rijksmuseum, Vondelpark, Jordaan neighborhood');

insert into activities (day_id, trip_id, title, location_name, lat, lng, start_time, cost_amount, cost_currency, category, order_index) values
(eu_day1_id, europe_trip_id, 'Arrive Amsterdam Schiphol', 'Amsterdam Airport Schiphol', 52.3105, 4.7683, '11:00', 0, 'EUR', 'transport', 0),
(eu_day1_id, europe_trip_id, 'Anne Frank House', 'Anne Frank House, Prinsengracht 263', 52.3752, 4.8840, '14:00', 14, 'EUR', 'sightseeing', 1),
(eu_day1_id, europe_trip_id, 'Canal boat tour', 'Central Amsterdam', 52.3676, 4.9041, '17:00', 18, 'EUR', 'activity', 2),
(eu_day1_id, europe_trip_id, 'Dinner: Pllek restaurant', 'Pllek, Amsterdam-Noord', 52.3943, 4.9137, '19:30', 35, 'EUR', 'food', 3),
(eu_day2_id, europe_trip_id, 'Rijksmuseum', 'Rijksmuseum, Museumstraat 1', 52.3600, 4.8852, '09:30', 22, 'EUR', 'sightseeing', 0),
(eu_day2_id, europe_trip_id, 'Vondelpark picnic', 'Vondelpark, Amsterdam', 52.3578, 4.8686, '12:30', 12, 'EUR', 'food', 1),
(eu_day2_id, europe_trip_id, 'Jordaan neighborhood stroll', 'Jordaan, Amsterdam', 52.3740, 4.8800, '15:00', 0, 'EUR', 'sightseeing', 2);

end;

end $$;
