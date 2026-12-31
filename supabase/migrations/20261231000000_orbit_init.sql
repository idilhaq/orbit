-- Orbit: Postgres Schema, Indexes, Triggers & Row-Level Security
-- Target: Supabase Postgres 15+

-- ---------------------------------------------------------------------------
-- 1. Helper trigger for updated_at (SECURITY INVOKER + fixed search_path)
-- ---------------------------------------------------------------------------
create or replace function public.orbit_set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- 2. User Profile & Preferences (1 row per authenticated user)
-- ---------------------------------------------------------------------------
create table if not exists public.orbit_profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  north_star text not null default 'Become someone who creates, moves & stays curious',
  current_day smallint not null default 1 check (current_day between 1 and 365),
  energy_level text not null default 'steady' check (energy_level in ('low', 'steady', 'high')),
  theme_mode text not null default 'light' check (theme_mode in ('light', 'dark')),
  theme_style text not null default 'almanac' check (
    theme_style in ('almanac', 'original', 'minimalist', 'elegant', 'cute', 'happy', 'forest')
  ),
  sound_enabled boolean not null default true,
  ambient_mood text not null default 'observatory' check (
    ambient_mood in ('observatory', 'solar_wind', 'quiet_pulse')
  ),
  ambient_volume numeric(3, 2) not null default 0.55 check (
    ambient_volume >= 0 and ambient_volume <= 1
  ),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists orbit_profiles_updated_at on public.orbit_profiles;
create trigger orbit_profiles_updated_at
  before update on public.orbit_profiles
  for each row execute function public.orbit_set_updated_at();

-- ---------------------------------------------------------------------------
-- 3. Active & Retired Resolutions
-- ---------------------------------------------------------------------------
create table if not exists public.orbit_resolutions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  category text not null default 'custom',
  color text not null default '#2E8B7D',
  cadence text not null default 'daily' check (cadence in ('daily', '3x_week', 'weekly')),
  altitude numeric(5, 1) not null default 65 check (altitude >= 0 and altitude <= 100),
  tier_spark text not null,
  tier_cruise text not null,
  tier_full text not null,
  anchor_cue text not null default '',
  capsule_why text not null default '',
  capsule_rescue_note text not null default '',
  capsule_sealed_date text not null default 'Dec 31, 2026',
  shield_until_day smallint check (
    shield_until_day is null or shield_until_day between 1 and 365
  ),
  shield_reason text,
  last_burn_day smallint check (
    last_burn_day is null or last_burn_day between 1 and 365
  ),
  orbit_angle double precision not null default 0,
  orbit_speed double precision not null default 0.16,
  created_day smallint not null default 1 check (created_day between 1 and 365),
  status text not null default 'active' check (status in ('active', 'retired')),
  retired_day smallint check (
    retired_day is null or retired_day between 1 and 365
  ),
  lesson_learned text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists orbit_resolutions_user_status_idx
  on public.orbit_resolutions (user_id, status, created_at);

drop trigger if exists orbit_resolutions_updated_at on public.orbit_resolutions;
create trigger orbit_resolutions_updated_at
  before update on public.orbit_resolutions
  for each row execute function public.orbit_set_updated_at();

-- ---------------------------------------------------------------------------
-- 4. Flight Logs (Burns, Shields, Recalibrations)
-- ---------------------------------------------------------------------------
create table if not exists public.orbit_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  resolution_id uuid references public.orbit_resolutions (id) on delete set null,
  resolution_title text not null,
  color text not null default '#2E8B7D',
  day smallint not null check (day between 1 and 365),
  log_type text not null check (
    log_type in ('spark', 'cruise', 'full', 'shield', 'recalibrate')
  ),
  note text not null default '',
  altitude_after numeric(5, 1),
  upgraded_from text check (
    upgraded_from is null or upgraded_from in ('spark', 'cruise', 'full')
  ),
  created_at timestamptz not null default now()
);

create index if not exists orbit_logs_user_day_idx
  on public.orbit_logs (user_id, day desc, created_at desc);

create index if not exists orbit_logs_resolution_id_idx
  on public.orbit_logs (resolution_id);

-- ---------------------------------------------------------------------------
-- 5. Explicit Role Grants (Authenticated only; guests stay local)
-- ---------------------------------------------------------------------------
revoke all on public.orbit_profiles from anon;
revoke all on public.orbit_resolutions from anon;
revoke all on public.orbit_logs from anon;

grant select, insert, update, delete on public.orbit_profiles to authenticated;
grant select, insert, update, delete on public.orbit_resolutions to authenticated;
grant select, insert, update, delete on public.orbit_logs to authenticated;

-- ---------------------------------------------------------------------------
-- 6. Row-Level Security Policies (Optimized with (select auth.uid()))
-- ---------------------------------------------------------------------------
alter table public.orbit_profiles enable row level security;
alter table public.orbit_resolutions enable row level security;
alter table public.orbit_logs enable row level security;

-- orbit_profiles policies
drop policy if exists "orbit_profiles_select_own" on public.orbit_profiles;
create policy "orbit_profiles_select_own" on public.orbit_profiles
  for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "orbit_profiles_insert_own" on public.orbit_profiles;
create policy "orbit_profiles_insert_own" on public.orbit_profiles
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "orbit_profiles_update_own" on public.orbit_profiles;
create policy "orbit_profiles_update_own" on public.orbit_profiles
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "orbit_profiles_delete_own" on public.orbit_profiles;
create policy "orbit_profiles_delete_own" on public.orbit_profiles
  for delete to authenticated
  using ((select auth.uid()) = user_id);

-- orbit_resolutions policies
drop policy if exists "orbit_resolutions_select_own" on public.orbit_resolutions;
create policy "orbit_resolutions_select_own" on public.orbit_resolutions
  for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "orbit_resolutions_insert_own" on public.orbit_resolutions;
create policy "orbit_resolutions_insert_own" on public.orbit_resolutions
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "orbit_resolutions_update_own" on public.orbit_resolutions;
create policy "orbit_resolutions_update_own" on public.orbit_resolutions
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "orbit_resolutions_delete_own" on public.orbit_resolutions;
create policy "orbit_resolutions_delete_own" on public.orbit_resolutions
  for delete to authenticated
  using ((select auth.uid()) = user_id);

-- orbit_logs policies
drop policy if exists "orbit_logs_select_own" on public.orbit_logs;
create policy "orbit_logs_select_own" on public.orbit_logs
  for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "orbit_logs_insert_own" on public.orbit_logs;
create policy "orbit_logs_insert_own" on public.orbit_logs
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "orbit_logs_update_own" on public.orbit_logs;
create policy "orbit_logs_update_own" on public.orbit_logs
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "orbit_logs_delete_own" on public.orbit_logs;
create policy "orbit_logs_delete_own" on public.orbit_logs
  for delete to authenticated
  using ((select auth.uid()) = user_id);
