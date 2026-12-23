-- Run once (safe to re-run). Records when the Mess In-charge opens a check stage early.
create table if not exists public.mess_check_opens (
  mess           text not null check (mess in ('girls','old_hostel','new_hostel')),
  meal_date      date not null,
  meal           text not null check (meal in ('breakfast','lunch','snacks','dinner')),
  stage_id       text not null references public.mess_check_stages(id),
  opened_by      uuid references public.profiles(id) on delete set null,
  opened_by_name text not null,
  opened_at      timestamptz not null default now(),
  -- One per stage per meal: it can't be opened (or announced) twice.
  primary key (mess, meal_date, meal, stage_id)
);
-- No policies on purpose: only the app's server can read or write this.
alter table public.mess_check_opens enable row level security;
