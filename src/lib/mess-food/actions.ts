"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { campusNow, MEAL_LABELS, messForStudent } from "@/config/mess";
import { ETA_CHOICES, etaLabel, servingNow, type Eta } from "@/config/mess-food";
import { isMessInCharge } from "@/config/mess-checks";
import { getCurrentProfile } from "@/lib/auth";
import { loadMenu } from "@/lib/mess/core";
import { createAdminClient } from "@/lib/supabase/admin";
import type { ActionResult } from "@/lib/tickets/actions";
import { peopleWith, studentFood, tell, type Person, type StudentFood } from "./core";

/** "Food finished" writes. Check the profile here, write with the service role. */

const NOT_SET_UP = "This is not set up yet. Please tell the warden.";

async function student() {
  const { profile } = await getCurrentProfile();
  const mess = profile?.role === "student" ? messForStudent(profile.hostel, profile.wing) : null;
  return profile && mess ? { id: profile.id, mess } : null;
}

function refresh() {
  revalidatePath("/");
  revalidatePath("/hostel/mess");
  revalidatePath("/mess-desk");
}

/** Polled by the student card. */
export async function getStudentFood(): Promise<StudentFood | null> {
  const me = await student();
  return me ? studentFood(me.id, me.mess) : null;
}

/** One tap: starts the alert, or joins the one already open ("Me too"). */
export async function reportFoodFinished(): Promise<ActionResult> {
  const me = await student();
  if (!me) return { ok: false, error: "Only students of this mess can report it." };
  const state = await studentFood(me.id, me.mess);
  if (!state) return { ok: false, error: NOT_SET_UP };
  const db = createAdminClient();
  let alertId = state.open?.id;
  let started = false;

  if (!alertId) {
    if (!state.canReport) return { ok: false, error: "You can't start an alert right now." };
    const now = campusNow();
    const { timings } = await loadMenu(me.mess);
    const meal = servingNow(now, timings);
    if (!meal) return { ok: false, error: "This can only be reported during a meal." };
    const { data, error } = await db.from("mess_food_alerts").insert({ mess: me.mess, meal_date: now.date, meal, started_by: me.id, started_at: new Date().toISOString() }).select("id").single();
    if (data) {
      alertId = data.id as string;
      started = true;
    } else if (error?.code === "23505") {
      // Someone else got there a moment earlier: join theirs.
      const { data: other } = await db.from("mess_food_alerts").select("id").eq("mess", me.mess).is("resolved_at", null).maybeSingle();
      alertId = other?.id as string | undefined;
    }
    if (!alertId) {
      console.error("[mess-food] report", error?.message);
      return { ok: false, error: "Could not send it. Please try again." };
    }
    if (started) {
      await db.from("mess_food_alert_joins").insert({ alert_id: alertId, user_id: me.id });
      await tell(await peopleWith("in_charge"), { title: "Food finished ({meal})", body: "A student reported it. Tap to reply.", vars: { meal: MEAL_LABELS[meal] }, link: "/mess-desk", tag: `food-${alertId}` });
    }
  }
  if (!started) await db.from("mess_food_alert_joins").upsert({ alert_id: alertId, user_id: me.id }, { onConflict: "alert_id,user_id", ignoreDuplicates: true });
  refresh();
  return { ok: true };
}

async function inCharge(): Promise<string | null> {
  const { profile } = await getCurrentProfile();
  return profile && isMessInCharge(profile.role, profile.department) ? profile.id : null;
}

async function reporters(alertId: string): Promise<Person[]> {
  const { data } = await createAdminClient()
    .from("mess_food_alert_joins")
    .select("profile:profiles!mess_food_alert_joins_user_id_fkey(id, full_name, role, language)")
    .eq("alert_id", alertId);
  return ((data ?? []) as unknown as { profile: Person }[]).map((r) => r.profile);
}

export async function replyFoodAlert(id: string, eta: number): Promise<ActionResult> {
  const who = await inCharge();
  if (!who) return { ok: false, error: "Only the mess in-charge can do this." };
  if (!z.uuid().safeParse(id).success || !ETA_CHOICES.includes(eta as Eta)) return { ok: false, error: "Choose a time." };
  const { data } = await createAdminClient()
    .from("mess_food_alerts")
    .update({ eta_minutes: eta, replied_at: new Date().toISOString(), replied_by: who })
    .eq("id", id)
    .is("resolved_at", null)
    .select("id");
  if (!data?.length) return { ok: false, error: "This alert is already closed." };
  await tell(await reporters(id), { title: "More food in about {n} minutes", body: "The mess in-charge replied.", vars: { n: etaLabel(eta) }, link: "/hostel/mess", tag: `food-${id}` });
  refresh();
  return { ok: true };
}

export async function closeFoodAlert(id: string, resolution: "back" | "false_alarm"): Promise<ActionResult> {
  const who = await inCharge();
  if (!who) return { ok: false, error: "Only the mess in-charge can do this." };
  if (!z.uuid().safeParse(id).success || !["back", "false_alarm"].includes(resolution)) return { ok: false, error: "Unknown alert." };
  const { data } = await createAdminClient()
    .from("mess_food_alerts")
    .update({ resolved_at: new Date().toISOString(), resolved_by: who, resolution })
    .eq("id", id)
    .is("resolved_at", null)
    .select("id");
  if (!data?.length) return { ok: false, error: "This alert is already closed." };
  if (resolution === "back") await tell(await reporters(id), { title: "Food is back", body: "You can go and take it now.", link: "/hostel/mess", tag: `food-${id}` });
  refresh();
  return { ok: true };
}
