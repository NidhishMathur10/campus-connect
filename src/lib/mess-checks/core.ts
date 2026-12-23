import "server-only";
import { campusNow, type Meal, type Timings } from "@/config/mess";
import {
  DEFAULT_CHECK_MEALS,
  DEFAULT_CHECK_MESS,
  effectiveStart,
  MESS_CHECK_BUCKET,
  PHOTO_KEEP_DAYS,
  CHECKED_MESSES,
  stageApplies,
  type CheckedBy,
  stageWindow,
  type BoardMeal,
  type CheckedMess,
  type CheckItem,
  type CheckRecord,
  type CheckSettings,
  type CheckStage,
  type MealMark,
} from "@/config/mess-checks";
import { loadMenu } from "@/lib/mess/core";
import { createAdminClient } from "@/lib/supabase/admin";

/** Reads for mess checks. Service role only: every caller checks who is asking first. */

export async function loadCheckSettings(): Promise<CheckSettings> {
  const { data } = await createAdminClient()
    .from("app_settings")
    .select("key, value")
    .in("key", ["mess_check_mess", "mess_check_meals", "mess_check_started_at", "mess_check_meal_started"]);
  const map = new Map((data ?? []).map((r) => [r.key as string, r.value as unknown]));
  return {
    // A mess that is no longer in use falls back to the default.
    mess: CHECKED_MESSES.find((m) => m === map.get("mess_check_mess")) ?? DEFAULT_CHECK_MESS,
    meals: (map.get("mess_check_meals") as Meal[]) ?? DEFAULT_CHECK_MEALS,
    startedAt: (map.get("mess_check_started_at") as string) ?? null,
    mealStartedAt: (map.get("mess_check_meal_started") as CheckSettings["mealStartedAt"]) ?? {},
  };
}

/** Null until the tables exist (schema.sql not run yet), so pages can hide the feature. */
export async function loadCheckSetup(): Promise<{ settings: CheckSettings; stages: CheckStage[]; items: CheckItem[] } | null> {
  const db = createAdminClient();
  const [settings, stages, items] = await Promise.all([
    loadCheckSettings(),
    db.from("mess_check_stages").select("*").order("sort"),
    db.from("mess_check_items").select("*").order("sort").order("added_at"),
  ]);
  if (stages.error || items.error) return null;
  return { settings, stages: stages.data as CheckStage[], items: items.data as CheckItem[] };
}

/** Is this student one of the committee for the mess being checked? */
export async function isCommitteeMember(userId: string, mess: CheckedMess): Promise<boolean> {
  const { data } = await createAdminClient().from("mess_committee_members").select("user_id").eq("user_id", userId).eq("mess", mess).maybeSingle();
  return !!data;
}

/** Short-lived links to private check photos. */
async function signedUrls(paths: string[]): Promise<Map<string, string>> {
  if (!paths.length) return new Map();
  const { data } = await createAdminClient().storage.from(MESS_CHECK_BUCKET).createSignedUrls(paths, 3600);
  return new Map((data ?? []).flatMap((d) => (d.path && d.signedUrl ? [[d.path, d.signedUrl] as const] : [])));
}

interface OpenRow {
  meal_date: string;
  meal: Meal;
  stage_id: string;
  opened_by_name: string;
  opened_at: string;
}

export interface CheckDay {
  date: string;
  closed: { reason: string | null } | null;
  meals: BoardMeal[];
}

/**
 * The checklist for each date, with what was done, what is open and what was missed.
 * `photos`: "all" for the warden / in-charge, "own" for a member, "none" for everyone else.
 */
export async function loadCheckDays(
  dates: string[],
  { viewerId, photos }: { viewerId?: string; photos: "all" | "own" | "none" },
): Promise<CheckDay[] | null> {
  const setup = await loadCheckSetup();
  if (!setup) return null;
  const { settings, stages, items } = setup;
  const db = createAdminClient();
  const [menu, meals, closures, opened] = await Promise.all([
    loadMenu(settings.mess),
    db.from("mess_check_meals").select("id, meal_date, meal, ticket:tickets(ticket_no)").eq("mess", settings.mess).in("meal_date", dates),
    db.from("mess_closures").select("closed_date, reason").eq("mess", settings.mess).in("closed_date", dates),
    // Empty until supabase/mess-early-open.sql has been run.
    db.from("mess_check_opens").select("meal_date, meal, stage_id, opened_by_name, opened_at").eq("mess", settings.mess).in("meal_date", dates),
  ]);
  const opens = (opened.data ?? []) as OpenRow[];
  const mealRows = (meals.data ?? []) as unknown as { id: string; meal_date: string; meal: Meal; ticket: { ticket_no: string } | null }[];
  const { data: checkData } = mealRows.length
    ? await db.from("mess_checks").select("*").in("meal_id", mealRows.map((m) => m.id))
    : { data: [] };
  const records = (checkData ?? []) as CheckRecord[];
  const visible = (r: CheckRecord) => photos === "all" || (photos === "own" && r.checked_by === viewerId);
  const urls = await signedUrls(records.filter((r) => r.photo_path && visible(r)).map((r) => r.photo_path!));

  return dates.map((date) => {
    const closure = (closures.data ?? []).find((c) => c.closed_date === date);
    return {
      date,
      closed: closure ? { reason: closure.reason as string | null } : null,
      meals: settings.meals.map((meal) => buildMeal(date, meal, menu.timings, { stages, items, settings, mealRows, records, opens, urls, viewerId, closed: !!closure })),
    };
  });
}

function buildMeal(
  date: string,
  meal: Meal,
  timings: Timings,
  ctx: {
    stages: CheckStage[];
    items: CheckItem[];
    settings: CheckSettings;
    mealRows: { id: string; meal_date: string; meal: Meal; ticket: { ticket_no: string } | null }[];
    records: CheckRecord[];
    opens: OpenRow[];
    urls: Map<string, string>;
    viewerId?: string;
    closed: boolean;
  },
): BoardMeal {
  const row = ctx.mealRows.find((m) => m.meal_date === date && m.meal === meal);
  const now = Date.now();
  const own = ctx.settings.mealStartedAt[meal];
  const startedAt = ctx.settings.startedAt ? Math.max(Date.parse(ctx.settings.startedAt), own ? Date.parse(own) : 0) : Infinity;
  let records: CheckRecord[] = [];
  const stages = ctx.stages.filter((stage) => stageApplies(meal, stage.id)).map((stage) => {
    const window = stageWindow(date, timings[meal].start, stage);
    const opened = ctx.opens.find((o) => o.meal_date === date && o.meal === meal && o.stage_id === stage.id);
    const start = effectiveStart(window.start, opened?.opened_at);
    const end = window.end;
    const list = ctx.items
      .filter((i) => i.stage_id === stage.id)
      .flatMap((item) => {
        const r = row ? ctx.records.find((x) => x.meal_id === row.id && x.item_id === item.id) : undefined;
        // An item counts if it was on the list for the whole window.
        const applies = Date.parse(item.added_at) <= end.getTime() && (!item.retired_at || Date.parse(item.retired_at) >= end.getTime());
        if (!r && (ctx.closed || !applies)) return [];
        const state = r ? "done" : end.getTime() <= startedAt ? "off" : now < start.getTime() ? "upcoming" : now < end.getTime() ? "open" : "missed";
        if (r) records = [...records, r];
        const record = r
          ? {
              passed: r.passed,
              note: r.note,
              checker_name: r.checker_name,
              checker_role: r.checker_role ?? "committee",
              checked_at: r.checked_at,
              photo_deleted_at: r.photo_deleted_at,
              photoUrl: (r.photo_path && ctx.urls.get(r.photo_path)) || null,
              mine: r.checked_by === ctx.viewerId,
            }
          : null;
        return [{ id: item.id, label: item.label, state: state as BoardMeal["stages"][number]["items"][number]["state"], record }];
      });
    return {
      id: stage.id,
      name: stage.name,
      start: start.toISOString(),
      end: end.toISOString(),
      scheduledStart: window.start.toISOString(),
      opened: opened ? { by: opened.opened_by_name, at: opened.opened_at } : null,
      items: list,
    };
  });

  return { meal, date, mark: markOf(stages.flatMap((s) => s.items), checkedBy(records)), ticketNo: row?.ticket?.ticket_no ?? null, stages };
}

/** Any failure = problem; every item passed = checked; anything left = no stamp. */
function markOf(items: BoardMeal["stages"][number]["items"], by: CheckedBy): MealMark {
  if (items.some((i) => i.record && !i.record.passed)) return { kind: "problem", by };
  if (!items.length || items.some((i) => !i.record)) return null;
  return { kind: "checked", at: items.map((i) => i.record!.checked_at).sort().at(-1)!, by };
}

function checkedBy(records: CheckRecord[]): CheckedBy {
  const warden = records.filter((r) => r.checker_role === "warden").length;
  return !warden ? "committee" : warden === records.length ? "warden" : "both";
}

/** Today's stamps for students of the checked mess. Empty for everyone else, and if anything fails. */
export async function todaysMarks(mess: string | null): Promise<{ date: string; marks: Partial<Record<Meal, MealMark>> }> {
  const date = campusNow().date;
  try {
    const settings = await loadCheckSettings();
    if (mess !== settings.mess) return { date, marks: {} };
    const [day] = (await loadCheckDays([date], { photos: "none" })) ?? [];
    return { date, marks: Object.fromEntries((day?.meals ?? []).map((m) => [m.meal, m.mark])) };
  } catch (err) {
    console.error("[mess-checks] marks", err);
    return { date, marks: {} };
  }
}

/** Photos older than 60 days are deleted; the records stay. No scheduler, so this runs when history is opened. */
export async function purgeOldPhotos(): Promise<void> {
  try {
    const db = createAdminClient();
    const cutoff = new Date(Date.now() - PHOTO_KEEP_DAYS * 86_400_000).toISOString();
    const { data } = await db.from("mess_checks").select("photo_path").not("photo_path", "is", null).lt("checked_at", cutoff).limit(500);
    const paths = (data ?? []).map((r) => r.photo_path as string);
    if (!paths.length) return;
    const { error } = await db.storage.from(MESS_CHECK_BUCKET).remove(paths);
    if (error) return void console.error("[mess-checks] purge", error.message);
    await db.from("mess_checks").update({ photo_path: null, photo_deleted_at: new Date().toISOString() }).in("photo_path", paths);
  } catch (err) {
    console.error("[mess-checks] purge", err);
  }
}
