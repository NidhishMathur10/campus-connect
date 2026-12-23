-- Run once (safe to re-run) on the hostel-only project. Warden backup checks + "Food finished" alerts.

alter table public.mess_checks
  add column if not exists checker_role text not null default 'committee'
  check (checker_role in ('committee','warden'));

create table if not exists public.mess_food_alerts (
  id                uuid primary key default gen_random_uuid(),
  mess              text not null check (mess in ('girls','old_hostel','new_hostel')),
  meal_date         date not null,
  meal              text not null check (meal in ('breakfast','lunch','snacks','dinner')),
  started_by        uuid references public.profiles(id) on delete set null,
  started_at        timestamptz not null default now(),
  eta_minutes       int check (eta_minutes in (5,10,20)),   -- 20 means "20 or more"
  replied_at        timestamptz,
  replied_by        uuid references public.profiles(id) on delete set null,
  resolved_at       timestamptz,
  resolved_by       uuid references public.profiles(id) on delete set null,
  resolution        text check (resolution in ('back','false_alarm','meal_ended')),
  warden_alerted_at timestamptz,   -- bell put in
  warden_pushed_at  timestamptz    -- phone push sent
);
-- Only one open alert per mess.
create unique index if not exists mess_food_alerts_one_open
  on public.mess_food_alerts (mess) where resolved_at is null;

create table if not exists public.mess_food_alert_joins (
  alert_id  uuid not null references public.mess_food_alerts(id) on delete cascade,
  user_id   uuid not null references public.profiles(id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (alert_id, user_id)
);

-- No policies on purpose: only the app's server can read or write these.
alter table public.mess_food_alerts      enable row level security;
alter table public.mess_food_alert_joins enable row level security;

-- The 15-minute timer: the database puts the warden's bell alert in by itself. No secrets needed.
create extension if not exists pg_cron;

create or replace function public.alert_warden_food()
returns void language sql security definer set search_path = public as $$
  with late as (
    update mess_food_alerts set warden_alerted_at = now()
    where resolved_at is null and warden_alerted_at is null
      and started_at < now() - interval '15 minutes'
    returning id
  )
  insert into notifications (user_id, kind, title, body, link)
  select p.id, 'notice', 'Food finished: not fixed in 15 minutes', 'Open the board to see it.', '/staff'
  from late cross join profiles p where p.role = 'warden';
$$;

revoke execute on function public.alert_warden_food() from public, anon, authenticated;

select cron.schedule('food-alerts', '* * * * *', 'select public.alert_warden_food()');
