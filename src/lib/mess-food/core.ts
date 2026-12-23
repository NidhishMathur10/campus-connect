import "server-only";
import { ACTIVE_MESSES, campusNow, MEAL_LABELS, type Meal } from "@/config/mess";
import { BACK_SHOWN_MIN, FOOD_HISTORY_DAYS, servingNow, WARDEN_AFTER_MIN } from "@/config/mess-food";
import { shiftDate } from "@/config/mess-checks";
import { inBackground } from "@/lib/email/send";
import { translate, type Lang } from "@/lib/i18n/staff";
import { loadMenu } from "@/lib/mess/core";
import { notify } from "@/lib/notifications";
import { pushToPeople } from "@/lib/push/send";
import { createAdminClient } from "@/lib/supabase/admin";

/** Reads for "Food finished". Service role only: every caller checks who is asking first. */

export interface FoodAlert {
  id: string;
  mess: string;
  meal_date: string;
  meal: Meal;
  started_by: string | null;
  started_at: string;
  eta_minutes: number | null;
  replied_at: string | null;
  resolved_at: string | null;
  resolution: "back" | "false_alarm" | "meal_ended" | null;
  warden_alerted_at: string | null;
  warden_pushed_at: string | null;
}

export interface Reporter {
  id: string;
  name: string;
  roll_no: string | null;
  first: boolean;
}

/** Names included: only for the Mess In-charge and the warden. */
export interface FoodAlertFull extends FoodAlert {
  reporters: Reporter[];
}

export type Person = { id: string; full_name: string; role: string; language: string | null };

export async function peopleWith(role: "warden" | "in_charge"): Promise<Person[]> {
  let q = createAdminClient().from("profiles").select("id, full_name, role, language");
  q = role === "warden" ? q.eq("role", "warden") : q.eq("role", "staff").eq("department", "Mess In-charge");
  const { data } = await q;
  return (data ?? []) as Person[];
}

/** Bell (optional) and phone push, each person in their own language. Never blocks the action. */
export async function tell(people: Person[], opts: { title: string; body: string; vars?: Record<string, string | number>; link: string; tag: string; bell?: boolean }) {
  if (!people.length) return;
  const text = (p: Person) => {
    const lang: Lang = p.language === "hi" && p.role === "staff" ? "hi" : "en";
    return { title: translate(lang, opts.title, opts.vars), body: translate(lang, opts.body, opts.vars) };
  };
  if (opts.bell !== false) await notify(people.map((p) => ({ user_id: p.id, kind: "notice" as const, link: opts.link, ...text(p) })));
  inBackground(() => pushToPeople(people, (p) => ({ ...text(p), tag: opts.tag, url: opts.link }), { template: "mess_food" }));
}

/**
 * Housekeeping, run whenever an alert is read: closes alerts whose meal is over, and tells the warden
 * about one open too long. The database timer also puts in the warden's bell, so each step is claimed once.
 */
export async function sweepFoodAlerts(): Promise<void> {
  try {
    const db = createAdminClient();
    const { data, error } = await db.from("mess_food_alerts").select("*").is("resolved_at", null);
    if (error || !data?.length) return;
    const now = campusNow();
    for (const alert of data as FoodAlert[]) {
      const { timings } = await loadMenu(alert.mess as (typeof ACTIVE_MESSES)[number]);
      const late = Date.now() - Date.parse(alert.started_at) >= WARDEN_AFTER_MIN * 60_000;
      const over = alert.meal_date !== now.date || servingNow(now, timings) !== alert.meal;
      if (late) {
        const vars = { meal: MEAL_LABELS[alert.meal], n: WARDEN_AFTER_MIN };
        const title = "Food finished: not fixed in {n} minutes";
        const body = "{meal}. Open the board to see it.";
        const claim = (column: "warden_alerted_at" | "warden_pushed_at") =>
          db.from("mess_food_alerts").update({ [column]: new Date().toISOString() }).eq("id", alert.id).is(column, null).select("id");
        const { data: bell } = await claim("warden_alerted_at");
        const { data: push } = await claim("warden_pushed_at");
        if (push?.length) await tell(await peopleWith("warden"), { title, body, vars, link: "/staff", tag: `food-${alert.id}`, bell: !!bell?.length });
      }
      if (over) {
        await db.from("mess_food_alerts").update({ resolved_at: new Date().toISOString(), resolution: "meal_ended" }).eq("id", alert.id).is("resolved_at", null);
      }
    }
  } catch (err) {
    console.error("[mess-food] sweep", err);
  }
}

async function withReporters(alerts: FoodAlert[]): Promise<FoodAlertFull[]> {
  if (!alerts.length) return [];
  const { data } = await createAdminClient()
    .from("mess_food_alert_joins")
    .select("alert_id, joined_at, profile:profiles!mess_food_alert_joins_user_id_fkey(id, full_name, roll_no)")
    .in("alert_id", alerts.map((a) => a.id))
    .order("joined_at");
  const rows = (data ?? []) as unknown as { alert_id: string; profile: { id: string; full_name: string; roll_no: string | null } }[];
  return alerts.map((a) => ({
    ...a,
    reporters: rows.filter((r) => r.alert_id === a.id).map((r) => ({ id: r.profile.id, name: r.profile.full_name, roll_no: r.profile.roll_no, first: r.profile.id === a.started_by })),
  }));
}

/** Open alerts, with names. Null until supabase/mess-food.sql has been run. */
export async function loadOpenAlerts(): Promise<FoodAlertFull[] | null> {
  const { data, error } = await createAdminClient().from("mess_food_alerts").select("*").is("resolved_at", null).order("started_at");
  return error ? null : withReporters(data as FoodAlert[]);
}

export async function loadFoodHistory(): Promise<FoodAlertFull[] | null> {
  const since = shiftDate(campusNow().date, -(FOOD_HISTORY_DAYS - 1));
  const { data, error } = await createAdminClient()
    .from("mess_food_alerts")
    .select("*")
    .not("resolved_at", "is", null)
    .gte("meal_date", since)
    .order("started_at", { ascending: false });
  return error ? null : withReporters(data as FoodAlert[]);
}

/** What a student sees: a count and a wait, never a name. */
export interface StudentFood {
  canReport: boolean;
  open: { id: string; meal: Meal; count: number; eta: number | null; joined: boolean } | null;
  back: boolean;
}

export async function studentFood(userId: string, mess: string): Promise<StudentFood | null> {
  await sweepFoodAlerts();
  const db = createAdminClient();
  const [{ data: open, error }, { timings }] = await Promise.all([
    db.from("mess_food_alerts").select("*").eq("mess", mess).is("resolved_at", null).maybeSingle(),
    loadMenu(mess as (typeof ACTIVE_MESSES)[number]),
  ]);
  if (error) return null;
  const now = campusNow();
  const meal = servingNow(now, timings);
  if (open) {
    const a = open as FoodAlert;
    const { data: joins } = await db.from("mess_food_alert_joins").select("user_id").eq("alert_id", a.id);
    const ids = (joins ?? []).map((j) => j.user_id as string);
    return { canReport: false, open: { id: a.id, meal: a.meal, count: ids.length, eta: a.eta_minutes, joined: ids.includes(userId) }, back: false };
  }
  if (!meal) return { canReport: false, open: null, back: false };
  const { data: today } = await db.from("mess_food_alerts").select("resolution, resolved_at, started_by").match({ mess, meal_date: now.date, meal });
  const blocked = (today ?? []).some((a) => a.resolution === "false_alarm" && a.started_by === userId);
  const back = (today ?? []).some((a) => a.resolution === "back" && Date.now() - Date.parse(a.resolved_at as string) < BACK_SHOWN_MIN * 60_000);
  return { canReport: !blocked, open: null, back };
}
