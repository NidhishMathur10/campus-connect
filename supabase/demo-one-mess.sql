-- Demo data only, run once: old sample tickets named messes that are no longer in use.
update public.tickets set
  title         = replace(replace(title, 'Old Hostel Mess', 'New Hostel Mess'), 'Girls Mess', 'New Hostel Mess'),
  summary       = replace(replace(summary, 'Old Hostel Mess', 'New Hostel Mess'), 'Girls Mess', 'New Hostel Mess'),
  original_text = replace(replace(original_text, 'Old Hostel Mess', 'New Hostel Mess'), 'Girls Mess', 'New Hostel Mess'),
  english_text  = replace(replace(english_text, 'Old Hostel Mess', 'New Hostel Mess'), 'Girls Mess', 'New Hostel Mess'),
  building      = 'New Hostel Mess'
where building in ('Girls Mess', 'Old Hostel Mess');
