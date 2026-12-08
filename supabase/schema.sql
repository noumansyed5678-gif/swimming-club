-- Swimming Club — database setup.
-- Run this once in Supabase: Dashboard → SQL Editor → New query → paste → Run.

-- 1. Bookings made through the website.
create table if not exists public.bookings (
  id            bigint generated always as identity primary key,
  ref           text not null unique check (ref ~ '^SWC-[A-Z0-9]{5}$'),
  created_at    timestamptz not null default now(),
  season        text not null,
  period        text not null,
  shift         text not null,
  kids          jsonb not null check (jsonb_typeof(kids) = 'array' and jsonb_array_length(kids) between 1 and 6),
  parent_name   text not null check (char_length(parent_name) between 1 and 200),
  parent_phone  text not null check (char_length(parent_phone) between 1 and 40),
  method        text not null check (method in ('knet', 'card')),
  discount_pct  int not null default 0 check (discount_pct between 0 and 100),
  total         numeric(10, 3) not null check (total >= 0),
  lang          text not null default 'en' check (lang in ('en', 'ar'))
);

-- 2. Who may open /admin. Add a row per admin (see step 4 below).
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);

-- 3. Row-level security: the public site can only ADD bookings, never read them.
--    Only signed-in users listed in public.admins can read bookings.
alter table public.bookings enable row level security;
alter table public.admins   enable row level security;

drop policy if exists "website can add bookings" on public.bookings;
create policy "website can add bookings" on public.bookings
  for insert to anon, authenticated
  with check (true);

drop policy if exists "admins can read bookings" on public.bookings;
create policy "admins can read bookings" on public.bookings
  for select to authenticated
  using (exists (select 1 from public.admins a where a.user_id = auth.uid()));

drop policy if exists "admins can see own admin row" on public.admins;
create policy "admins can see own admin row" on public.admins
  for select to authenticated
  using (user_id = auth.uid());

-- 4. Make yourself an admin:
--    a) Dashboard → Authentication → Users → Add user → enter your email + a password
--       (tick "Auto Confirm User").
--    b) Then run this, with your email:
--
--    insert into public.admins (user_id)
--    select id from auth.users where email = 'you@example.com';
--
-- Also recommended: Authentication → Sign In / Providers → turn OFF "Allow new users to sign up",
-- so nobody else can create an account.
