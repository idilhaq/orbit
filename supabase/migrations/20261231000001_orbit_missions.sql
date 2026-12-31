-- Orbit: Add Missions (finite achievable goals with checkpoints & early completion)
-- Additive migration — safe to run on existing orbit databases.

alter table public.orbit_resolutions
  add column if not exists kind text not null default 'habit'
    check (kind in ('habit', 'mission')),
  add column if not exists target_day smallint
    check (target_day is null or target_day between 1 and 365),
  add column if not exists milestones jsonb not null default '[]'::jsonb,
  add column if not exists completed_day smallint
    check (completed_day is null or completed_day between 1 and 365),
  add column if not exists victory_note text;

-- Update status constraint on orbit_resolutions to allow 'completed'
alter table public.orbit_resolutions
  drop constraint if exists orbit_resolutions_status_check;

alter table public.orbit_resolutions
  add constraint orbit_resolutions_status_check
    check (status in ('active', 'completed', 'retired'));

-- Update log_type constraint on orbit_logs to allow 'milestone' and 'complete'
alter table public.orbit_logs
  drop constraint if exists orbit_logs_log_type_check;

alter table public.orbit_logs
  add constraint orbit_logs_log_type_check
    check (log_type in ('spark', 'cruise', 'full', 'shield', 'recalibrate', 'milestone', 'complete'));
