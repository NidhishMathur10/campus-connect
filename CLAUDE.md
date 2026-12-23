# CampusConnect — Project Spec (read this before every task)

A hostel management system for one college (about 700 students), launching around April. It began as a hackathon project; that version (hostel + education) is kept on the branch `hackathon-version`, and hostel-only work happens on `hostel-only`.
The team does not know React/Next.js: explain any manual step (dashboard clicks, env vars) in plain, numbered instructions. Section numbers are stable because code comments cite them; §14, §21 and §22 were the removed Education features.

## 1. What we are building
An AI-powered hostel platform that turns informal student complaints into clear, trackable tickets, with Safety & Security reporting, Lost & Found, the mess menu, notices and sports equipment.

Core requirements (MUST all work):
1. Accept a written complaint, location, and optional photograph.
2. Extract the issue, summarise it, and request missing information.
3. Suggest a category and responsible department using a supplied routing guide.
4. Flag potentially duplicate reports for staff review.
5. Staff dashboard to assign tickets and update status.
6. Students see a ticket number and progress history.
Gemini must interpret complaints, analyse photos, and generate structured ticket details.
Also required: Hindi complaint entry, recurring-issue analysis.

**Out of scope:** there is no Education section (academic complaints, Q&A, private doubts, teacher ratings and concerns, academic notices) and no teacher, HOD or Academic Office role.

## 2. Tech stack
- Next.js (App Router) + TypeScript + Tailwind CSS + shadcn/ui + lucide-react icons + recharts (charts)
- Supabase: Postgres, Auth, Storage (bucket `complaint-photos`), Realtime
- Gemini via `@google/genai` SDK, called ONLY from server code (route handlers / server actions). Model name from env `GEMINI_MODEL` (default: latest Gemini Flash model). Always use structured JSON output with a response schema; validate with zod.
- Deploy: Vercel
- Database: hostel-only needs its OWN Supabase project. Never run `schema.sql` or `npm run seed` on the hackathon project (both refuse when they find its `questions` table).
- Env vars: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `GEMINI_API_KEY`, `GEMINI_MODEL`, `NEXT_PUBLIC_COLLEGE_NAME`; email (§15): `COLLEGE_EMAIL_DOMAIN`, `APP_URL`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `EMAIL_FROM`, `DEMO_NOTIFY_EMAIL`; WhatsApp (§18): `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_WHATSAPP_FROM`, `DEMO_NOTIFY_WHATSAPP`, `WHATSAPP_AUTOMATED_ENABLED`; demo helper (§19): `NEXT_PUBLIC_DEMO_MODE`
- Never expose service role key or Gemini key to the browser.

## 3. Config (keep in `src/config/*.ts`, single source of truth)
College name: from `NEXT_PUBLIC_COLLEGE_NAME` (placeholder "Your College").

### Locations
Buildings: Old Hostel (Boys Wing / Girls Wing — mixed hostel), New Hostel (Boys only), Block A (contains Library), Block B, Block C, Block D, Girls Mess, Old Hostel Mess (Boys), New Hostel Mess (Boys), Gym (inside Old Hostel), Sports Complex (multiple courts; sports material issued here).
Floors: Basement, Ground, 1st, 2nd, 3rd, 4th, 5th.
**Hostel layout (Old Hostel and New Hostel):** 4 students per room; every room has its own attached washrooms, bathrooms and balconies. There are NO common washrooms, and we do NOT track which washroom/bathroom — the room number is enough (students add detail in the complaint text; the AI never asks "which washroom").
**Hostel location = building → floor → EITHER (a) a room number (`tickets.room_no`, e.g. `204`) OR (b) a common area stored in `tickets.spot`:** Corridor, Staircase, Water cooler / RO, Laundry machine (+ machine ID), Gym, Mess, Other (free text, saved as `Other: <text>`). The report form pre-fills the student's own hostel, floor and room from their profile, with an "It's somewhere else" option. Messes, Gym and Sports Complex (separate buildings) keep a free-text spot; academic blocks keep block + floor + room/lab (see Education module).
**Scope (`tickets.scope`: `room` | `floor` | `building`):** how many rooms an issue affects. The AI asks "Only your room, or other rooms on this floor too?" for Water Supply (no water / low pressure), Electricity (power cut) and Internet (Wi-Fi outage / slow Wi-Fi); a ticket with a room defaults to `room` otherwise.
Spot (non-hostel buildings): free text (court, dining hall, etc.). Blocks A–D stay in the list as campus places for Lost & Found and safety reports.
Washing machines (selectable IDs): New Hostel Ground NH-G-W1..W4; New Hostel 3rd floor NH-3-W1..W4; Old Hostel Ground OH-G-W1..W3; Old Hostel Basement OH-B-W1..W3.

### Routing guide — Hostel & Campus module
| Category | Typical issues | Department | Default priority | SLA |
|---|---|---|---|---|
| Plumbing | leaks, taps, flush, drainage | Estate / Maintenance | Medium | 24h |
| Water Supply | no water, low pressure, geyser, water cooler/RO | Estate / Maintenance | High | 4h |
| Electricity | lights, fans, sockets, switches, power cut, AC | Electrical Maintenance | Medium | 24h |
| Cleanliness | washrooms, garbage, corridors, pests | Housekeeping | Medium | 24h |
| Internet | Wi-Fi down/slow, login, LAN port | IT Cell | Medium | 24h |
| Laundry | washing machines | Estate / Maintenance | Low | 72h |
| Room Repair | door, bed, cupboard, window, lock | Estate / Maintenance | Medium | 24h |
| Gym | gym equipment/facility | Estate / Maintenance | Low | 72h |
| Sports | courts, sports material | Estate / Maintenance | Low | 72h |
| Mess Food | quality, quantity, hygiene of food | Mess Committee | Medium | 24h |
| Other | unclear / doesn't fit | Warden (manual triage) | Low | 72h |

Priority rules: Urgent (SLA 2h) overrides any category for safety hazards — sparking, exposed wires, flooding near electricals, gas smell, fire risk, injury risk.

## 4. Roles & access
- student — self sign-up (full name, roll number, hostel, wing, room, password). Roll number is the username; internally email = `<rollno>@campusconnect.app`. Sees only own tickets (plus tickets they joined via "Me too").
- staff — belongs to one department; sees and manages tickets of that department.
- warden — admin of Hostel module; sees all hostel tickets (never security tickets); can escalate to Dean.
- security_officer / arc — Safety & Security module staff (see §12).
- sports_incharge — issues and takes back sports equipment.
- dean — Dean of Student Affairs; sees hostel escalations + everything read-only.
Staff/admin accounts are seeded only (no staff sign-up).

Seeded demo accounts (password `demo1234` for all), shown as one-click quick-login buttons on the login page:
- Students: Aarav Mehta (2616400101, New Hostel, room 204), Priya Singh (2616400102, Old Hostel Girls Wing, room G-108), Rahul Verma (2616400103, Old Hostel Boys Wing, room B-305), Kabir Khanna (2616400104, New Hostel, room 204 — Aarav's roommate, for the "Me too" demo). Three more seeded New Hostel 2nd-floor students (Vikram 207, Ishaan 212, Dev 219; `hidden: true` in `demo-accounts.ts`, no quick-login button) exist only to make the floor-level seed pattern realistic; two more hidden students (Ananya 2616400108, Sahil 2616400109) add sports loan history and mess ratings.
- Staff: Ramesh, Mahesh (Estate / Maintenance); Suresh, Dinesh (Electrical Maintenance); Kamla, Sunita (Housekeeping); Rohit, Ankit (IT Cell); Mr. Sharma (Mess Committee)
- Warden: Mr. Rao · Dean: Dr. Iyer (Dean of Student Affairs)

## 5. Data model (Supabase)
- profiles: id (= auth.users.id), full_name, roll_no (unique, nullable for non-students), role, department (nullable), hostel, wing, room, email, phone (E.164, nullable), whatsapp_optin bool, created_at
- tickets: id, ticket_no (text, `CC-1001`, from a sequence), tracking_pin (legacy, unused), module ('hostel' | 'security'), is_confidential, hide_identity, reporter_id, original_text, language ('en'|'hi'|other), english_text, title, summary, category, department, priority, ai_meta jsonb (confidence + reason per field, extracted issue, model), photo_url, photo_analysis jsonb (observed, matches_complaint, notes), building, floor, room_no (hostel room number), spot (common area / free-text spot), machine_id, scope ('room'|'floor'|'building', hostel only), status, details_incomplete bool, assigned_to (profile id), duplicate_of (ticket id), duplicate_score, duplicate_reason, duplicate_status ('none'|'flagged'|'merged'|'dismissed'), escalated bool, reopen_count int, rating int, feedback text, sla_due_at, resolved_at, created_at, updated_at
- ticket_events: id, ticket_id, actor_id, actor_name, actor_role, type ('created'|'status_change'|'assigned'|'note'|'duplicate_flagged'|'merged'|'duplicate_dismissed'|'override'|'escalated'|'reopened'|'rating'|'me_too'), from_status, to_status, note, created_at — this is the student-visible progress history (internal-only types may be hidden from students).
- ticket_followers: ticket_id, user_id (for "Me too")
- escalations: id, module, ticket_id (nullable), hotspot_key (nullable, e.g. `hostel|Plumbing|New Hostel|2nd`), reason ('recurring'|'reopened'|'sla_breach'|'manual'|'safety'), target_role ('dean'), brief, recommended_action, affected_count, status ('open'|'acknowledged'|'resolved'), directive, created_at
Statuses for tickets: Submitted → Assigned → In Progress → Resolved → Closed (student confirms fix). Reopened goes back to staff. Merged duplicates become 'Merged' and link to the original.
Enable RLS with sensible policies matching section 4. Enable Realtime on tickets and ticket_events.

## 6. AI pipeline (server-side, in `src/lib/ai/`)
1. analyzeComplaint(text, location, photo?, module, previousAnswers?) → JSON: language, english_text, title (≤8 words), summary (2–3 lines, English), extracted_issue, category, department, priority (+ is_safety_hazard), confidence per field (0–1), reason per field, photo_analysis {observed, matches_complaint, notes}, missing_fields[], follow_up_questions[] (max 3, in the student's language, friendly). Pass the routing guide + location list into the prompt. Required details: hostel → building, floor, and the room number (or the common area) — never "which washroom"; Plumbing/Water → what's happening & severity; Electricity → which item & sparking?; Water Supply / Electricity (power cut) / Internet (Wi-Fi outage) → scope ("Only your room, or other rooms on this floor too?" → `room`|`floor`|`building`); Internet → Wi-Fi or LAN; Laundry → machine ID; Mess Food → which mess & meal.
2. Missing-info loop: chat-style. Exactly ONE follow-up round. If still missing after the student's reply, create the ticket anyway with details_incomplete = true.
3. Student sees a preview card (title, summary, category editable, department, priority, photo analysis) and confirms.
4. findDuplicates(newTicket) → DB candidates: same module, same category, same building, status not Resolved/Closed, last 7 days, narrowed by place: **room-scope issues match only the same building + room + category (so roommates get "Me too")**; floor-scope issues also match tickets from other rooms on that floor, building-scope issues across the building; tickets from different rooms are never duplicates unless the issue is floor/building-wide. Common-area and mess tickets match by floor as before. If any, Gemini compares and returns per candidate: is_duplicate, similarity (0–1), reason. Before creating, offer student "This may already be reported as CC-xxxx — Me too, or submit as new?". If submitted as new and similarity ≥ 0.7 → duplicate_status 'flagged'. Staff can Merge or Not a duplicate.
5. escalationBrief(context) → brief + recommended_action.
6. hotspotInsight(hotspot) → one-line recommendation.
All AI calls: timeout + graceful fallback (never crash the UI; show a friendly error and allow manual entry).

## 7. Escalation rules
Run `checkEscalations()` after any ticket create/update and when admin dashboards load (no cron needed). Create an escalation (no duplicates for same key while open) when:
- recurring (a): the same place + category has ≥3 tickets in 30 days — same ROOM (or same common area)
- recurring (b), hostel **floor-level issue**: ≥3 DIFFERENT rooms on the same floor with the same category within 7 days (hotspot key `hostel|<category>|<building>|<floor>|*`) — the escalation brief and the hotspot Gemini recommendation point at a shared cause (e.g. inspect the floor pipeline / main valve)
- reopened: reopen_count ≥ 2
- sla_breach: Urgent/High ticket not Resolved past sla_due_at
- manual: Warden clicks "Escalate"
Escalations go to the Dean. Escalated tickets show a red "Escalated" badge to staff and student. The Dean can acknowledge and add a directive (also logged as a ticket event).

## 8. Screens
- /login (roll no + password, sign-up link, demo quick-login buttons), /signup
- / (student home): the "Hostel & Campus", "Safety & Security" and "Lost & Found" cards
- Hostel: Report (text, building, floor, then "A room" (pre-filled with the student's own room, "It's somewhere else") or "Common area" (Corridor, Staircase, Water cooler / RO, Laundry machine + machine ID, Gym, Mess, Other), photo with preview) → AI chat → preview → duplicate prompt → success with big ticket number; My Tickets (cards + vertical timeline, live via Realtime); ticket detail; after Resolved: "Fixed? Yes / No, reopen" + 1–5 star rating; Track by ticket number.
- Staff portal: stat cards (Open, Urgent, Possible Duplicates, Resolved Today); Kanban (Submitted / Assigned / In Progress / Resolved) + list view toggle; filters (module, category, department, priority, building, duplicates only); ticket detail drawer: amber duplicate banner with side-by-side comparison + Merge / Not a duplicate, AI panel (extracted issue, summary, category/department/priority with confidence + reason, photo analysis), original text + English translation, photo, assign dropdown, status change with note, overrides, full history. Hostel tickets show their place prominently ("Room 204" or the common area) plus an "Affects whole floor" badge for floor-scope tickets (cards, list view and drawer).
- Insights (warden/dean): charts by category, by building, avg resolution time, rating avg; Hotspots list with Gemini recommendations.
- Escalations (dean): list + detail with brief, linked tickets, acknowledge, directive.
- Lost & Found (students, security officer, warden): see §20.

## 9. Design system
Inspired by a modern SaaS look (do NOT copy any other site's logo — make our own simple logo: two overlapping rounded rings or a chat-bubble + check mark).
- Background: off-white (#F8FAFC) with a faint grid pattern
- Primary: deep navy #0F172A (buttons, hero/feature cards, white text); accents: sky-blue tints (#EFF6FF, #DBEAFE) for cards, vivid accent #3B82F6 / violet #7C3AED sparingly
- Floating pill-shaped white navbar with soft shadow; rounded-3xl cards, thin slate borders, soft shadows; pill buttons
- Font: Manrope (fallback DM Sans) via next/font; big bold headings; small uppercase letter-spaced labels (e.g. "AI SUMMARY", "PRIORITY")
- Badges: priority Urgent=red, High=orange, Medium=amber, Low=slate; each category its own soft color + lucide icon
- Fully responsive: students get a bottom tab bar on mobile; staff get sidebar + board on laptop, stacked list on mobile
- Subtle motion (fade/slide), skeleton loaders, a friendly "AI is reading your complaint…" animation; empty states with helpful text

## 10. Seed data
Script `npm run seed` (uses service role): creates all demo accounts + realistic hostel and safety tickets across categories and buildings, with events/history, including:
- all hostel tickets are room-specific (`room_no`) or common-area (`spot`) — there are no "common washroom" tickets
- a room hotspot: 4 plumbing tickets in New Hostel room 204 (Aarav + roommate Kabir) within 30 days (→ recurring escalation); Aarav's tap-dripping ticket stays open so Kabir's identical complaint triggers "Me too"
- a floor-level pattern: low water pressure in 4 different rooms (204, 207, 212, 219) on New Hostel 2nd floor within 5 days, two of them `scope = floor` (→ floor-level escalation with a recommendation to inspect the floor pipeline)
- one overdue Urgent electrical ticket (sparking socket) → sla_breach escalation
- several resolved/closed tickets with ratings; 2 Hindi complaints
Seed must be re-runnable (clears demo data first).

## 11. Working rules
- Work phase by phase; at the end of each phase list what to test manually and any dashboard/env steps.
- Keep code modular: `src/lib/ai`, `src/lib/supabase`, `src/config`, `src/components`, `src/app`.
- Prefer server actions/route handlers; type everything; no secrets client-side.
- Don't over-engineer; if something is ambiguous, pick the simplest option that satisfies this spec and note it.
- Before finishing a phase, run `npm run build` and fix all errors.

## 12. Safety & Security module (module = 'security') — Phase 5A
Third card on the student home: "Safety & Security" — "Your report is confidential".

### Routing guide — Safety & Security
| Category | Department | Priority | Confidential |
|---|---|---|---|
| Ragging | Anti-Ragging Committee | Urgent | always |
| Harassment / Bullying | Anti-Ragging Committee | Urgent | always |
| Threat / Fight / Violence | Security Office | Urgent | always |
| Theft / Lost item | Security Office | Medium | no |
| Unauthorized entry / Suspicious person | Security Office | High | no |
| Other safety concern | Security Office | Medium | student chooses |

Roles (seeded, password demo1234, on quick-login): `security_officer` "Mr. Yadav – Security Officer" (department Security Office); `arc` "Dr. Mehra – Anti-Ragging Committee Nodal Officer" (department Anti-Ragging Committee). Both use the normal staff board (Confidential lock badge on cards).

Confidentiality rules (enforced by RLS, not just UI):
- `tickets.is_confidential` tickets are visible ONLY to: the reporter, `arc` (all Anti-Ragging Committee tickets), the ASSIGNED security officer (confidential Security Office tickets are auto-assigned to a security officer on create), and `dean`. Warden, other staff and other students never see them.
- Excluded from: duplicate detection (whole security module skips it), "Me too", public tracking (whole security module), hotspots/recurring escalations (Insights shows only aggregated security counts), and every list visible to other students/departments.
- Optional `tickets.hide_identity` ("Hide my name from the investigating staff"): only `arc` and `dean` see the reporter; everyone else sees "Confidential reporter". Security officers cannot read student profiles via RLS.
- Ragging / Harassment / Threat → Urgent + immediate escalation to dean with reason `safety`.
- Department overrides cannot move a security ticket out of the security departments (or a normal ticket into them).

AI for this module (`src/lib/ai/analyze.ts`, separate system prompt): calm, supportive, non-judgmental; never asks the student to justify themselves or name people; follow-ups only for WHEN and WHERE (max 2, one round). Returns `is_emergency` for immediate danger. Gemini safety settings relaxed to BLOCK_NONE for this call; if blocked/failed, the student picks the category manually and the ticket is still created — never a scary error.

Emergency panel (always on the Safety report page; red when `is_emergency`): Campus Security number from `src/config/safety.ts` (placeholder) or 112; National Anti-Ragging Helpline 1800-180-5522 (24x7, toll free), helpline@antiragging.in, www.antiragging.in; tel:/mailto: links.

## 13. Public ticket tracking (no login) — Phase 5A
- Tracking needs ONLY the ticket number (no PIN). The `tickets.tracking_pin` column still exists in the DB (filled by a default) but is unused — don't show or require it, and don't drop it.
- "Track a ticket" card on /login (ticket number only) and a public `/track` page; data from `POST /api/track`.
- Response contains ONLY: ticket no, module, category, building (no floor/spot), status, priority, created date, and public timeline events (status + time + generic actor role like "Estate staff"). No names, complaint text, photos or notes.
- Security tickets and wrong/unknown numbers return the same "Ticket not found".
- Rate limit: 10 lookups per IP per 10 minutes (in-memory, per server instance).
- The logged-in "Track by ticket number" keeps working (it also never shows security tickets).

## 15. Email notifications (nodemailer)
- **Addresses:** `profiles.email` is the contact address (login stays `<rollno>@campusconnect.app`). It must end with `@<COLLEGE_EMAIL_DOMAIN>` (default `zenithschool.ai`, case-insensitive, rules in `src/config/email.ts`; the client forms get the domain as a prop). Students enter it at sign-up (pre-filled `<rollno>@zenithschool.ai`, editable; error "Please use your college email (@zenithschool.ai)"); every user can change it on `/profile` (user menu → Profile). Emails are unique. Users without an email are simply not emailed.
- **Sending:** `src/lib/email/` — `send.ts` (SMTP transport from env, `inBackground()` = Next.js `after()`, `deliver()` logs every attempt to `email_log`), `templates.ts` (navy/white HTML + plain text), `notify.ts` (who gets what). Missing `SMTP_HOST` = skipped silently. Failures are logged (`email_log.status = 'failed'` + error) and never affect the user's action. Gmail SMTP (App password) or Mailpit (`localhost:1025`, no auth).
- **Demo redirect:** if `DEMO_NOTIFY_EMAIL` is set, mail for seeded demo accounts (`isDemoEmail`) goes there with "[Demo: originally to x@zenithschool.ai]" on top; real users get mail at their own address. `npm run seed` gives every demo account an address (students `<rollno>@`, staff name-based like `ramesh@`, `dr.iyer@`, `prof.das@`).
- **Emails:** ticket created → reporter; Assigned / In Progress / Resolved (staff note + "Please confirm it's fixed") → reporter + all followers ("Me too" and merged); Merged into CC-xxxx → duplicate's reporter + followers; assignment → assigned staff; escalation → Dean with AI brief + recommended action (sent once, after the brief is written; `escalations.emailed_at`).
- **Confidential Safety tickets:** only the reporter, `arc` (own department) and `dean` are emailed, and the email only says "Update on your confidential report CC-xxxx — open the app to view". No details, never to the assigned security officer or warden.
- **Notification log:** `/email-log` (warden, dean; nav label "Notification log") shows recent email AND WhatsApp sends, failures and skips with a channel column (see §18); the warden never sees rows about Safety tickets.
- **Schema:** `profiles.email` (+ unique index), `escalations.emailed_at`, `email_log` table (RLS: warden/dean read). Re-run `schema.sql` after pulling.

## 16. Complaint moderation (text + photo, inside the analyze call)
- **One Gemini call:** `analyzeComplaint` also returns `text_moderation {level: allow|rephrase|block, reason}` and, only when a photo is attached, `photo_moderation {level: allow|privacy|block, reason, contains_people}` (`buildAnalysisSchema(module, audience, hasPhoto)`, rules in `moderationRules()` in `src/lib/ai/analyze.ts`, levels/messages in `src/config/moderation.ts`). No second moderation call. The analysis call now uses relaxed Gemini safety filters for every module so abusive text/images are classified instead of refused.
- **Text:** allow = normal complaints incl. angry/informal tone and mild slang (summary/title/english_text are always clean and professional); rephrase = insults/slurs/abuse aimed at a person → back to the form with "Please rephrase without abusive language — your complaint still matters", text/photo/location kept; block = spam, gibberish, obvious jokes/fakes, threats, sexual content → polite reason, nothing submitted. **Safety module:** never `rephrase` (coerced to allow in code); only clear spam/gibberish is blocked. In round 2 the student's reply is moderated too (rephrase stays in the chat, block returns to the form).
- **Photo:** allow = the issue/place; privacy = identifiable faces → "This photo shows people. Please retake it without faces."; block = explicit/gory/offensive/memes/unrelated. Rejected photos are removed from the form and **deleted from storage** by `/api/ai/analyze` (and their `photo_analysis` dropped); the student can retake or continue without. If Gemini's own safety filter refuses a request that has a photo, the photo is dropped and treated as blocked and the text is analysed alone (the only extra call, failure path only). **Safety module:** a photo with people is allowed as evidence (`ai_meta.photo_has_people`), and the photo URL/analysis is removed server-side (`redactPhoto` in `staff-queries.ts`) for everyone except `arc` and `dean`.
- **Failures:** if the AI is unavailable (or the photo can't be read for checking) the complaint is still allowed, `ai_meta.moderation = "unchecked"` and staff see a grey "Not moderated" badge (cards, list, drawer); checked tickets store `"passed"`.
- **Log + flag:** `moderation_log` (user_id, roll_no, module, kind, level, reason — never the complaint text) records every rephrase/privacy/block. 3+ `block` rows in 24h list the roll number with the count on the warden's Ticket Board (`ModerationFlags`). No automatic bans.
- **Limit:** moderation runs in the report flow (browser → `/api/ai/analyze`); `createTicket` trusts the result, like the rest of the flow.
- **Schema:** adds `moderation_log` (RLS: warden reads).

## 17. Theme (light / dark / system)
- **One source of truth:** `scripts/theme-tokens.json` (light + dark value for every token) → `npm run theme:build` writes `src/app/globals.css`. Never edit the generated token block by hand.
- **Tokens:** `--bg --surface --surface-2 --surface-inverse --border --text --text-muted --text-inverse --primary --primary-fg --accent --input-bg --input-border --placeholder --ring`, plus a `-bg`/`-fg` pair for success, warning, danger, info, violet, neutral, every priority (`prio-*`) and category (`cat-*`). Tailwind utilities: `bg-surface`, `text-text-muted`, `bg-warning-bg text-warning-fg`, ...
- **Rules:** use no raw palette colours (`bg-white`, `text-slate-500`, `border-amber-200`, hex/rgb) in `src/`; a `*-bg` / surface token is always used with its matching `*-fg` / text token. `npm run check:theme` enforces both and checks WCAG contrast of every pair in both modes; run it before committing UI changes.
- Toggle: `src/components/theme/theme-toggle.tsx` (next-themes, class strategy, default System).

## 18. WhatsApp (share buttons now; automated alerts behind a flag)
- **Automated sending is OFF by default.** `WHATSAPP_AUTOMATED_ENABLED=true` turns on the Twilio code below; when unset/false `deliverWhatsApp()` returns immediately (no Twilio call, nothing logged). Reason: the Twilio trial sender only allows pre-approved templates without variables ("ContentSid Required"); production needs Meta-approved templates with variables.
- **Share on WhatsApp buttons** (`src/components/common/whatsapp-share.tsx`, plain `https://wa.me/?text=` links, no API/accounts, WhatsApp-green `bg-whatsapp`/`text-whatsapp-fg` tokens): student `TicketDetail` (also faculty My Reports) and the report success screen share ticket no + title + status + `APP_URL/track?no=CC-xxxx`; the staff drawer's Reporter section has "Send update on WhatsApp" (ticket no, status, latest visible note, track link) that opens `wa.me/<digits>` directly when the reporter has a `profiles.phone`. Hidden for confidential/security tickets and hidden reporters. `/track?no=` pre-fills and auto-looks-up the ticket.
- Profile: phone field kept; toggle reads "Automated WhatsApp alerts — coming soon".
- Automated-flow details (only when the flag is on):
- **Same events as email (§15):** ticket created, assigned, in progress, resolved ("Reply in the app to confirm it's fixed" + link), merged, escalation → Dean, staff assignment. Short plain-text messages (<500 chars) with ticket number, status and an `APP_URL` link. Code: `src/lib/email/whatsapp.ts` (Twilio REST via the `twilio` package, server-only, `deliverWhatsApp()`), called from `wa()` in `notify.ts` right next to each email send, inside `inBackground()` so a failure never blocks the user.
- **Env:** `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN` (secret, server-only), `TWILIO_WHATSAPP_FROM` (e.g. `whatsapp:+14155238886`), `DEMO_NOTIFY_WHATSAPP` (E.164). If any is missing nothing is sent and the attempt is logged as `skipped` ("X is not set").
- **Opt-in:** `profiles.phone` (E.164) + `profiles.whatsapp_optin`, set on `/profile` ("WhatsApp updates"; note: in the sandbox each person must first send the join code to the Twilio number). Only opted-in people with a number are messaged.
- **Demo accounts:** messages for seeded demo accounts (no opt-in needed) go to `DEMO_NOTIFY_WHATSAPP`, prefixed "[Demo: for Aarav Mehta]".
- **Confidential Safety tickets:** same recipients as email (reporter, `arc`, `dean`) and only "Update on your confidential report CC-xxxx — open the app to view", never details.
- **Log:** `email_log` is shared by both channels: `channel` ('email'|'whatsapp'), `status` ('sent'|'failed'|'skipped'), `to_email` holds the address or phone number, `error` holds the failure/skip reason. Re-run `schema.sql` after pulling.

## 19. Auto-assignment + SLA watcher
- **Staff availability:** `profiles.on_leave` (bool), `profiles.preferred_buildings` (text[]), `profiles.last_assigned_at`. Staff toggle their own "I'm on leave" in the Ticket Board header (`OnLeaveToggle`); warden/dean manage everyone on `/directory` ("Staff directory", grouped by department: name, open tickets, on-leave switch, preferred buildings editor). Seed: Sunita is on leave; Ramesh/Mahesh/Suresh/Dinesh/Kamla/Rohit/Ankit have preferred buildings (`demo-accounts.ts`).
- **Auto-assign** (`src/lib/assignment.ts`, `autoAssignTicket`): runs in `createTicket`, on reopen (student `reopenTicket`, `wardenReopenTicket`) and after a department override leaves a ticket unassigned. Candidates = `staff` of the ticket's department, not on leave → preferred building first → fewest open jobs (Assigned / In Progress / Reopened) → least recently assigned (`last_assigned_at`). Sets status Assigned, `assigned_auto = true`, event "Auto-assigned to <name> — <reason>" (e.g. "fewest open jobs (1)"), emails + bell to the staff member (`notifyStaffAssigned`) and the student (`notifyTicketStatus`). Nobody available → stays unassigned, internal note + alert to the warden. Never auto-assigned: "Other" (warden triage lane), Safety & Security tickets, confidential tickets.
- **Settings** (`app_settings` table, warden edits on `/directory`): auto-assign on/off per department (key `auto_assign_disabled`, default on) and "auto re-assign manual assignments" (`reassign_manual`, default off).
- **SLA watcher** (`src/lib/sla-watcher.ts`, `runSlaWatcher()`, idempotent — every step claims its ticket with a guarded UPDATE): (1) at 75% of the SLA window (`sla_started_at` or `created_at` → `sla_due_at`) one reminder to the assignee (email + WhatsApp flag + bell, `sla_reminded_at`, internal event); (2) deadline missed → `pickAssignee` excluding everyone in `assignment_history` + the current assignee, status Assigned, fresh `sla_due_at`/`sla_started_at` from now by priority, `reassign_count + 1`, history entry, event "Reassigned from <old> to <new>: deadline missed", alerts to warden, old and new staff; (3) second missed deadline (`sla_breach_count >= 2`) → `sla_breach` escalation to the Dean (`createSlaBreachEscalation`). Manually assigned tickets (`assigned_auto = false`): reminder + "flagged" alert only, no re-assignment, unless `reassign_manual` is on; a flagged ticket keeps its overdue deadline and `sla_reminded_at >= sla_due_at` marks it handled. Urgent/High tickets nobody auto-assigned still escalate at their first miss (legacy rule in `checkEscalations`, `assigned_auto = false` only). **Confidential Safety tickets:** never re-assigned; arc (own department) + Dean get content-free reminders (`notifyStaffAlert` filters recipients itself).
- **Running it:** called when the staff board, escalations, insights and staff directory pages load (throttled to once a minute per server instance) and by "Run SLA check now" (warden/dean, board header + directory). TODO in `sla-watcher.ts`: schedule it with Supabase pg_cron + pg_net hitting a protected route.
- **Waiting for parts / external dependency:** staff drawer, only on In Progress tickets, note required (`pauseTicketSla`) → `sla_paused_at`, `waiting_reason`, student-visible note, grey "Waiting on parts" badge, "SLA paused" countdown, watcher skips it. "Resume work" (`resumeTicketSla`) or any status change extends `sla_due_at` by the paused time (`resumeSlaFields`, `sla_paused_seconds`). Board filter "Waiting on parts".
- **Demo helper:** warden/dean drawer button "⏩ Simulate deadline passed" sets `sla_due_at` to 1 minute ago (only when `NEXT_PUBLIC_DEMO_MODE=true` or `npm run dev`; `DEMO_MODE` in `config/assignment.ts`), then "Run SLA check now".
- **UI:** violet "Auto-assigned" and amber "Reassigned ×n" badges on cards, list rows and the drawer; SLA countdown grey → amber at 75% → red when overdue; history shows every auto event; Insights → Department performance has a "Reassignments" column.
- **Schema:** adds the columns above on `profiles` / `tickets` and the `app_settings` table — re-run `schema.sql` after pulling; re-run `npm run seed` for the new staff data.

## 20. Lost & Found (students report, `security_officer` manages)
- **Who:** `student` accounts post items and claim found ones (`LF_REPORTER_ROLES` in `src/config/lost-found.ts`). `security_officer` runs the desk (approve/reject claims, confirm matches, mark returned, dispose). `warden` sees everything read-only. Dean, `staff` and `arc` have no access. Routes: `/lost-found` (listing, tabs **Lost / Found / My items**), `/lost-found/report`, `/lost-found/[id]`, `/lost-found/desk` (officer + warden). The layout (`src/app/lost-found/layout.tsx`) picks the student or staff shell by role; "Lost & Found" is a student top/bottom tab and a sidebar item for the security officer and warden. The security officer now also gets the notification bell.
- **Data (schema.sql, re-run it):** `lost_found_items` (type lost|found, `item_no` `LF-101…`, `description` = reporter's own words (private), `public_description` = AI-cleaned text everyone reads, item_category, color, brand, marks, `sensitive`, building, spot, happened_at, photo_url + `photo_path`, status open|matched|claimed|returned|expired, held_at security_office|with_finder, pickup_note, verification_question + `verification_answer` (never shown to claimants), `disposition` disposed|donated), `lost_found_matches` (lost_id, found_id, score, reason, status suggested|confirmed|rejected), `lost_found_claims` (item_id = the found item, claimant_id, optional `lost_id`, answer, match_score/match_reason copied at claim time, status pending|approved|rejected, reviewed_by, review_note), `lost_found_log` (audit trail: actor name + roll number, action, detail). `reset_lost_found_seq()` is used by the seed.
- **RLS is the safety net, not the filter:** reporters only read their own items/claims; `security_officer` and `warden` read everything. The public listing is built on the server (`src/lib/lost-found/queries.ts`, service role) and sanitised by `toPublic()`: no reporter id/name, others read `public_description` instead of the raw text, `verification_answer` is never sent, and for **sensitive** items (always Phone, Wallet, ID card, Laptop / charger, or AI/reporter flagged) brand and marks are hidden and the photo URL is replaced by `/api/lost-found/photo/[id]`, a server-side `sharp` blur (fails closed). Owner and staff get the real photo. Names and roll numbers are only attached for security officer / warden (desk, item page staff section).
- **Report flow** (`ReportItemFlow`): form (lost/found, text, building, spot, date-time, optional photo, found: held at Security Office or with finder) → `POST /api/lost-found/analyze` (ONE Gemini call, `src/lib/ai/lost-found.ts`: title, clean public description, item_category, color, brand, marks, `sensitive`, verification question for found items, plus the **same** `text_moderation` / `photo_moderation` rules as complaints via `moderationRules()`; a face printed on an ID card is not a person; rephrase/block/privacy go back to the form, rejected photos are deleted from storage, logged in `moderation_log` with module `lost_found`) → editable preview (category, colour, brand, marks, public description, sensitive checkbox, verification Q/A) → `createLostFoundItem`. AI down → the preview opens empty and the post is saved with `ai_meta.moderation = "unchecked"`. Numbers of 6+ digits are scrubbed from titles/public text (`scrubNumbers`).
- **Matching** (`runMatching` in `src/lib/lost-found/core.ts`, runs after create via `inBackground`): opposite type, status open/matched, created in the last **14 days**, not the same reporter, same category (or either "Other"), not already paired. `scoreMatches` sends descriptions + up to 6 photos to Gemini (score 0–1 + reason; keyword fallback if Gemini fails). **Score ≥ 0.7** (`LF_MATCH_THRESHOLD`) is saved as a `suggested` match and both people get "A possible match was found" (email + WhatsApp flag + in-app bell, `src/lib/email/lost-found-notify.ts`, same helpers/demo redirect/`email_log` as tickets). Suggestions do not change item status; the officer's **Confirm** sets both items `matched` and tells the owner to claim.
- **Claim flow:** on a found item (not your own, open/matched) "This is mine" → the owner answers the verification question (or describes a hidden detail) → `lost_found_claims` row (links their matched lost report + AI reason automatically) → officer notified → desk shows found item vs claimant's lost report side by side, AI match reason, expected vs given answer → **Approve** (item `claimed`, linked lost report `claimed`, other pending claims auto-rejected, claimant told "Collect it from the Security Office", finder asked to hand it in if `with_finder`) or **Reject** (with note). Officer **Mark received** (finder → office) then **Mark returned** at handover (needs `held_at = security_office`); both sides become `returned`, finder thanked. Everything is written to `lost_found_log` with roll numbers.
- **Desk** (`LostFoundDesk`): stat cards; Pending claims; Suggested matches (Confirm / Not a match); Held at the Security Office (verification Q/A editor, Mark returned for claimed items); Still with the finder (Mark received); **30-day expiry list** (found items 25+ days old, `LF_EXPIRY_DAYS` / `LF_EXPIRY_WARN_DAYS`, buttons Donated / Disposed → status `expired` + `disposition`); activity log. Warden sees it read-only.
- **Safety link:** a Safety report categorised "Theft / Lost item" shows `LostFoundHint` on the preview card ("Lost something rather than stolen? Post it in Lost & Found") linking to `/lost-found/report?type=lost&text=…&building=…&spot=…` (form pre-filled). That category is never confidential.
- **Seed:** 4 found (black JBL earbuds at Block B library [Priya found; verification answer "A small white star sticker"], blue water bottle at Sports Complex [with finder], College ID card at New Hostel Mess [sensitive], black umbrella at Block A [27 days old → on the expiry list]) and 2 lost (Rahul's black earbuds → suggested 86% match with the JBL earbuds, Priya's physics textbook).

## 23. Notice board with known-issue alerts
- **Config:** `src/config/notices.ts` (types, `POSTER_RULES`, `audienceMatchesProfile`, `describeAudience`, `knownIssueCoversPlace`, expiry defaults). Input validation + audience sanitising in `src/lib/notices/input.ts`; writes in `src/lib/notices/actions.ts` (`publishNotice`, `updateNotice`, `resolveNotice`, `deleteNotice`, `markNoticesSeen`, `acknowledgeNotice`, `followKnownIssue`); reads in `src/lib/notices/queries.ts`.
- **Data (schema.sql, re-run it; re-run `npm run seed`):** `notices` (author_id + denormalised author_name/role, module `hostel|all|safety`, type `notice|urgent|known_issue|event`, title/body/summary + `title_hi`/`body_hi`, `category` (known issues), `audience` jsonb, `attachment_url`, `event_at`, `expected_fix_at`, `pinned`, `expires_at`, `status` active|resolved|expired, `resolved_at`, `resolution_note`), `notice_reads` (seen_at, acknowledged), `notice_followers` ("Me too" on known issues), `notice_log` (audit: posted / edited / resolved / me_too). SQL helpers `floor_from_room()`, `notice_audience_matches()`, `notice_visible()`, `notice_audience_size()`. Storage bucket `notice-attachments` (PDF/JPG/PNG/WebP, 10 MB, public read, upload only into your own folder by poster roles).
- **Audience:** `{all}` or `{buildings[] (hostels), floors[], wings[]}`. Only `buildings`, `floors`, `wings` narrow who sees a notice (matched on the student's profile hostel / wing / the floor of their room); an empty list = no restriction.
- **RLS (`notice_visible`):** students read active/resolved, unexpired notices whose audience matches their profile; authors read their own; Dean reads all; warden hostel + all + safety. Insert needs a poster role and `author_id = auth.uid()`; update/delete = author or Dean. Reads/followers are readable by the user, the notice author and the Dean. The app never trusts the UI alone: `buildRow()` re-checks module, type and audience against `POSTER_RULES`.
- **Who posts:** warden → hostel; dean → any module incl. `all` and `safety`; security_officer → safety alerts (campus-wide, urgent or notice). Students cannot post. Staff nav item "Notices" (`/notices`, `/notices/new`, `/notices/[id]`, `/notices/[id]/edit`), `ROUTE_ACCESS` updated.
- **Compose (`NoticeComposer`):** rough text → "Improve with AI" (`POST /api/ai/improve-notice`, `src/lib/ai/notices.ts`, one Gemini call: title ≤10 words, cleaned body, 1-line summary, Hindi title + body; facts never invented; AI down = friendly message, author can still publish) → the author edits everything (a note says to check the facts) → Publish. Type, section, audience picker, attachment (browser upload to storage), pin, expiry (default 7 days; events expire `EVENT_GRACE_HOURS` = 6 after `event_at`), event time, expected fix time. Hindi is optional; the toggle only shows when a Hindi version exists.
- **Student surfaces:** "Notices" tab in Hostel (`/hostel/notices`, `ModuleTabs` in `components/common/module-tabs.tsx`) showing `hostel` + `all` + `safety`, pinned first, type badges, English / हिन्दी toggle, search, type filter, attachment preview (PDF chip or inline image), "Got it". Unread badge on the Notices tab and a Notices card on the student home (unread = active notices with no `notice_reads` row; opening the list records "seen"). **Urgent alerts:** red `UrgentBanner` at the top of the student home and the Hostel pages (and the Notices pages) until "Got it" or expiry. Bell for every new notice (`kind: notice`); **email (+ WhatsApp flag) only for urgent alerts and known issues** via `deliverAlert` (`src/lib/email/notice-notify.ts`, same demo redirects, `email_log`).
- **Known issues ↔ complaints:** in the report preview (`KnownIssueCard`, students only) an active `known_issue` notice whose module + `category` equal the AI category and whose audience covers the complaint's building/floor shows "This is a known issue: <title> — expected fix <time>" with **Me too (follow updates)** (adds to `notice_followers`, logs `me_too`, the ticket can still be submitted) and **My issue is different** (hides the card). Poster view shows "X students affected". **Resolve** (author / Dean, optional note) is a guarded update, sets `resolved`, keeps the notice visible for `RESOLVED_VISIBLE_HOURS` = 24 as "Resolved", and notifies every follower once (bell + email, "Resolved: <title>").
- **Poster view:** list with "Seen by N of M" (M = students in the audience, `notice_audience_size`), got-it count, followers; detail page with reach bar, Hindi preview, activity log, Edit / Mark resolved / Delete.
- **Expiry:** `expires_at` is the source of truth; `sweepExpiredNotices()` marks overdue active notices `expired` whenever a list loads.
- **Seed (`scripts/seed-notices.ts`, re-run `npm run seed`):** pinned hostel fees notice (Mr. Rao), urgent "Power shutdown in Block C, 2–4 PM today" (Dr. Iyer, `all`), known issue "No water supply: New Hostel 2nd–5th floor" (Mr. Rao, Water Supply, fix by 6 PM, Vikram follows it), event "Annual Sports Day" (Dr. Iyer, 5 days ahead); each with a Hindi version, a few reads/acks, and bell rows.

## 24. Installable app + phone push notifications (Web Push)
- **PWA:** `src/app/manifest.ts` (name CampusConnect, `start_url "/"` — the proxy sends each role to its `ROLE_HOME`, standalone, icons 192/512/maskable in `public/icons/`, built from `src/app/icon.svg` by `node scripts/build-icons.mjs`) and `public/sw.js` (push + notification click only, no offline cache; served `no-cache` via `next.config.ts`). `ServiceWorkerRegister` (root layout) registers it and captures `beforeinstallprompt`. `proxy.ts` matcher skips `manifest.webmanifest`, `sw.js`, `icons/`.
- **UI** (`src/components/push/`): `InstallApp` (Android/desktop Chrome button; iPhone shows "Share → Add to Home Screen" steps; hidden once installed) and `PushToggle` (state On / Off / Blocked in browser settings / needs-install on iPhone / unsupported, with help text; `audience="staff"` = "Turn on job alerts", `"student"` = "Get updates on this phone"). Both are on the staff My Jobs page (English / हिंदी) and on `/profile` for every role. Signing out removes this device's subscription (`forgetThisDevice`) so a shared phone stops buzzing for the previous person.
- **Server** (`src/lib/push/`): `send.ts` (`deliverPush` / `pushToPeople`, `web-push`, VAPID from env, 404/410 → subscription deleted, one `email_log` row per person with `channel = 'push'`: sent / failed / skipped; staff with no device = skipped, students with no device = silent), `messages.ts` (payloads: title "New job: <short title>", body "<location> · due in X", tag = ticket no, url = `/jobs/<no>` for staff / security officers, `/staff?t=<no>` for others, `/tickets|/reports/<no>` for reporters), `actions.ts` (save / remove / check subscription, server actions, own rows only). Table `push_subscriptions` (user_id, endpoint unique, keys jsonb, user_agent, created_at; RLS on, no policies = service role only).
- **Who gets a push:** staff — new job (`notifyStaffAssigned`: manual, auto-assign, SLA re-assignment), reopened job (`{reopened: true}`; also when auto-assign is off), 75% reminder (`notifyStaffAlert push:"reminder"`), warden/dean reply on a ticket (`help_reply`, push only), urgent / known-issue notices for the staff of the matching department. Warden — "Need help" requests (`help_request`); Dean — new escalation. Reporters + followers — ticket created / Assigned / In Progress / Resolved. Push never blocks the action (`inBackground`). **Confidential Safety tickets:** "New confidential case – open the app" / "Update on a confidential case – open the app" only, logged as `confidential_update` (hidden from the warden's log).
- **Env:** `NEXT_PUBLIC_VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY` (secret), `VAPID_SUBJECT` (`mailto:`); missing = push off silently (the Notification log shows a banner). The public key is inlined at build time, so redeploy after setting it.
- **Schema:** adds `push_subscriptions` — re-run `schema.sql`. iPhone only supports push for apps added to the Home Screen (iOS 16.4+).

## 25. Mess menu (Hostel module)
- **Config:** `src/config/mess.ts` — meals, default timings (Breakfast 07:30–09:30, Lunch 12:30–14:30, Snacks 17:00–18:00, Dinner 20:00–22:00), `DEFAULT_MENU` (the printed 2026-27 Odd Sem chart, Mon = day 0), campus-time helpers (`campusNow`, `mealStatus`), `messForStudent()` (New Hostel -> new_hostel, Old Hostel Girls Wing -> girls, else old_hostel), `isMessManager()` = Dean or `staff` in department "Mess Committee" (Mr. Sharma).
- **Data (schema.sql, re-run it):** `mess_menus` (mess `all|girls|old_hostel|new_hostel`, semester, day 0–6, meal, `items` jsonb `[{name, type veg|nonveg|either, alt?, alt_type?}]`, note), `daily_extras` (Pickles), `mess_timings`, `mess_menu_meta` (title + footer), `meal_ratings` (unique user/date/meal), `mess_translations` (cached Hindi dish names), `mess_rating_summaries` (cached AI comment summary). One shared menu is stored as mess = `all`; a row for a specific mess overrides it per day + meal (`loadMenu` in `src/lib/mess/core.ts`). If the tables are missing/empty the built-in `DEFAULT_MENU` is shown.
- **Student:** "Today's menu" card on the home page (`TodayMenuCard`: current/next meal with time, veg/non-veg dots, "Next: …", Full week link, English/हिन्दी); Hostel tab **Mess menu** (`/hostel/mess`): weekly grid on desktop, day tabs on mobile, today's meals with **Rate this meal** (only after the meal has started; the comment is moderated by `moderateMealComment`; re-rating replaces) and **Report a problem** (-> `/hostel?mess=<meal>`, which pre-fills the report form with the student's mess building, the meal and a starter sentence). Hindi dish names come from Gemini transliteration, cached in `mess_translations`.
- **Mess committee:** `/mess-menu` (nav "Mess menu"; warden and Dean also, warden read-only ratings): menu editor (day tabs x meals, veg/non-veg toggle per dish, "or choose" alternative, timings, daily extras, footer), **Upload menu photo** (`POST /api/mess/import`, one Gemini call reads the chart; the result only fills the editor, nothing is saved until "Save menu"), and **Ratings** (30-day averages per meal and day, lowest-rated dishes, cached AI summary of comments, refreshed when the comment count changes).
- **Seed (`npm run seed`):** the full menu, timings, and sample ratings with comments (none for today, so the live rating demo works).
