-- Security fix: tickets, ticket history and "Me too" are written only by the server.
-- Without this, a signed-in student could write rows straight to Supabase and skip the
-- moderation and priority checks. Safe to run more than once. Run on campusconnect-hostel.
drop policy if exists "tickets_insert"   on public.tickets;
drop policy if exists "events_insert"    on public.ticket_events;
drop policy if exists "followers_insert" on public.ticket_followers;
-- A checked complaint photo must not be swappable for another one afterwards.
drop policy if exists "complaint_photos_delete" on storage.objects;
