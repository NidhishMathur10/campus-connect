-- Run once (safe to re-run). Renames the staff department and remembers each person's language.
alter table public.profiles add column if not exists language text check (language in ('en','hi'));

create or replace function public.is_mess_manager()
returns boolean language sql stable security definer set search_path = public as $$
  select public.app_role()::text = 'dean'
      or (public.app_role()::text = 'staff' and public.app_department() = 'Mess In-charge')
$$;

update public.profiles set department = 'Mess In-charge' where department = 'Mess Committee';
update public.tickets  set department = 'Mess In-charge' where department = 'Mess Committee';
update public.ticket_events set note = replace(note, 'Mess Committee', 'Mess In-charge') where note like '%Mess Committee%';
update public.notifications set title = replace(title, 'Mess Committee', 'Mess In-charge'), body = replace(body, 'Mess Committee', 'Mess In-charge')
  where title like '%Mess Committee%' or body like '%Mess Committee%';
update public.app_settings set value = replace(value::text, 'Mess Committee', 'Mess In-charge')::jsonb
  where key = 'auto_assign_disabled' and value::text like '%Mess Committee%';
