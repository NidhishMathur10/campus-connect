"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { campusNow, MEALS, messForStudent } from "@/config/mess";
import { CHECKED_MESSES, clockOf, MAX_MEMBERS, MESS_CHECK_BUCKET, stageWindow } from "@/config/mess-checks";
import { PRIORITIES } from "@/config/routing";
import { getCurrentProfile } from "@/lib/auth";
import { loadMenu } from "@/lib/mess/core";
import { createAdminClient } from "@/lib/supabase/admin";
import type { ActionResult } from "@/lib/tickets/actions";
import type { Profile } from "@/lib/types";
import { isCommitteeMember, loadCheckSettings, loadCheckSetup } from "./core";
import { recordFailure } from "./ticket";

/** Mess check writes. Check the profile here, write with the service role. */

function refresh() {
  revalidatePath("/");
  revalidatePath("/hostel/mess");
  revalidatePath("/hostel/mess/checks");
  revalidatePath("/mess-checks");
}

// ---------------------------------------------------------------------------
// Committee member: check one item
// ---------------------------------------------------------------------------
const CheckSchema = z.object({
  meal: z.enum(MEALS),
  itemId: z.uuid(),
  passed: z.enum(["pass", "fail"]),
  note: z.string().trim().max(500),
});

export async function submitCheck(form: FormData): Promise<ActionResult> {
  const { profile } = await getCurrentProfile();
  if (!profile || profile.role !== "student") return { ok: false, error: "Please log in again." };
  const parsed = CheckSchema.safeParse(Object.fromEntries(["meal", "itemId", "passed", "note"].map((k) => [k, form.get(k) ?? ""])));
  if (!parsed.success) return { ok: false, error: "Choose pass or fail." };
  const { meal, itemId, note } = parsed.data;
  const passed = parsed.data.passed === "pass";
  if (!passed && note.length < 3) return { ok: false, error: "Say briefly what is wrong." };

  const photo = form.get("photo");
  if (!(photo instanceof Blob) || !photo.size || photo.size > 2_000_000) return { ok: false, error: "Take a photo first." };
  const bytes = Buffer.from(await photo.arrayBuffer());
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8) return { ok: false, error: "Take a photo first." };

  const setup = await loadCheckSetup();
  if (!setup) return { ok: false, error: "Mess checks are not set up yet." };
  const { settings, stages, items } = setup;
  if (messForStudent(profile.hostel, profile.wing) !== settings.mess || !(await isCommitteeMember(profile.id, settings.mess))) {
    return { ok: false, error: "Only mess committee members can do this check." };
  }
  if (!settings.meals.includes(meal)) return { ok: false, error: "This meal is not being checked." };
  const item = items.find((i) => i.id === itemId && !i.retired_at);
  const stage = stages.find((s) => s.id === item?.stage_id);
  if (!item || !stage) return { ok: false, error: "This item is no longer on the list." };

  const db = createAdminClient();
  const date = campusNow().date;
  const { data: closed } = await db.from("mess_closures").select("closed_date").eq("mess", settings.mess).eq("closed_date", date).maybeSingle();
  if (closed) return { ok: false, error: "The mess is marked closed today." };

  const { timings } = await loadMenu(settings.mess);
  const { start, end } = stageWindow(date, timings[meal].start, stage);
  const now = Date.now();
  if (now < start.getTime() || now >= end.getTime()) {
    return { ok: false, error: `${stage.name} can be checked from ${clockOf(start.toISOString())} to ${clockOf(end.toISOString())}.` };
  }

  const key = { mess: settings.mess, meal_date: date, meal };
  await db.from("mess_check_meals").upsert(key, { onConflict: "mess,meal_date,meal", ignoreDuplicates: true });
  const { data: mealRow } = await db.from("mess_check_meals").select("id").match(key).single();
  if (!mealRow) return { ok: false, error: "Could not save the check. Please try again." };

  const path = `${settings.mess}/${date}/${crypto.randomUUID()}.jpg`;
  const bucket = db.storage.from(MESS_CHECK_BUCKET);
  const upload = await bucket.upload(path, bytes, { contentType: "image/jpeg" });
  if (upload.error) {
    console.error("[mess-checks] upload", upload.error.message);
    return { ok: false, error: "Could not upload the photo. Please try again." };
  }

  const { error } = await db.from("mess_checks").insert({
    meal_id: mealRow.id,
    item_id: item.id,
    passed,
    note: note || null,
    photo_path: path,
    checked_by: profile.id,
    checker_name: profile.full_name,
    window_start: start.toISOString(),
    window_end: end.toISOString(),
  });
  if (error) {
    await bucket.remove([path]);
    if (error.code === "23505") {
      const { data: done } = await db.from("mess_checks").select("checker_name").eq("meal_id", mealRow.id).eq("item_id", item.id).maybeSingle();
      refresh();
      return { ok: false, error: `Already done by ${done?.checker_name ?? "another member"}.` };
    }
    console.error("[mess-checks] insert", error.message);
    return { ok: false, error: "Could not save the check. Please try again." };
  }

  if (!passed) {
    try {
      await recordFailure({ mealId: mealRow.id, mess: settings.mess, date, meal, label: item.label, note, priority: item.priority, member: profile });
    } catch (err) {
      console.error("[mess-checks] ticket", err);
      refresh();
      return { ok: false, error: "The check is saved, but the ticket could not be created. Please report it under Report a problem." };
    }
  }
  refresh();
  return { ok: true };
}

// ---------------------------------------------------------------------------
// Warden: members and settings
// ---------------------------------------------------------------------------
async function requireWarden(): Promise<Profile | null> {
  const { profile } = await getCurrentProfile();
  return profile?.role === "warden" ? profile : null;
}
const NOT_WARDEN = { ok: false, error: "Only the warden can change mess check settings." } as const;

function result(error: { message: string } | null): ActionResult {
  if (error) {
    console.error("[mess-checks]", error.message);
    return { ok: false, error: "Could not save. Please try again." };
  }
  refresh();
  return { ok: true };
}

const setting = (key: string, value: unknown) => ({ key, value, updated_at: new Date().toISOString() });

export async function addMember(rollNo: string): Promise<ActionResult> {
  const warden = await requireWarden();
  if (!warden) return NOT_WARDEN;
  const db = createAdminClient();
  const settings = await loadCheckSettings();
  const { data: student } = await db.from("profiles").select("id, hostel, wing, role").eq("roll_no", String(rollNo).trim()).maybeSingle();
  if (!student || student.role !== "student") return { ok: false, error: "No student has that roll number." };
  if (messForStudent(student.hostel, student.wing) !== settings.mess) return { ok: false, error: "That student does not eat at the checked mess." };
  const { data: members } = await db.from("mess_committee_members").select("user_id").eq("mess", settings.mess);
  if (members?.some((m) => m.user_id === student.id)) return { ok: false, error: "Already a member." };
  if ((members?.length ?? 0) >= MAX_MEMBERS) return { ok: false, error: `There are already ${MAX_MEMBERS} members. Remove one first.` };

  const { error } = await db.from("mess_committee_members").upsert({ user_id: student.id, mess: settings.mess, added_by: warden.id });
  if (!error && !settings.startedAt) await db.from("app_settings").upsert(setting("mess_check_started_at", new Date().toISOString()));
  return result(error);
}

export async function removeMember(userId: string): Promise<ActionResult> {
  if (!(await requireWarden())) return NOT_WARDEN;
  const { error } = await createAdminClient().from("mess_committee_members").delete().eq("user_id", userId);
  return result(error);
}

const BasicsSchema = z.object({ mess: z.enum(CHECKED_MESSES as [string, ...string[]]), meals: z.array(z.enum(MEALS)).min(1) });

export async function saveBasics(input: z.input<typeof BasicsSchema>): Promise<ActionResult> {
  if (!(await requireWarden())) return NOT_WARDEN;
  const parsed = BasicsSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Choose a mess and at least one meal." };
  const current = await loadCheckSettings();
  const rows = [setting("mess_check_mess", parsed.data.mess), setting("mess_check_meals", MEALS.filter((m) => parsed.data.meals.includes(m)))];
  // A new mess or meal must not fill the history with "missed" from before it was chosen.
  const added = parsed.data.mess !== current.mess || parsed.data.meals.some((m) => !current.meals.includes(m));
  if (current.startedAt && added) rows.push(setting("mess_check_started_at", new Date().toISOString()));
  const { error } = await createAdminClient().from("app_settings").upsert(rows);
  return result(error);
}

const StageSchema = z.object({
  id: z.string(),
  name: z.string().trim().min(2).max(30),
  opens: z.number().int().min(1).max(600),
  closes: z.number().int().min(0).max(599),
});

export async function saveStage(input: z.input<typeof StageSchema>): Promise<ActionResult> {
  if (!(await requireWarden())) return NOT_WARDEN;
  const parsed = StageSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Give a name and whole numbers of minutes." };
  const { id, name, opens, closes } = parsed.data;
  if (opens <= closes) return { ok: false, error: "A stage must open earlier than it closes." };
  const { error } = await createAdminClient().from("mess_check_stages").update({ name, opens_min_before: opens, closes_min_before: closes }).eq("id", id);
  return result(error);
}

const ItemSchema = z.object({ stageId: z.string(), label: z.string().trim().min(3).max(80), priority: z.enum(PRIORITIES) });

export async function addCheckItem(input: z.input<typeof ItemSchema>): Promise<ActionResult> {
  if (!(await requireWarden())) return NOT_WARDEN;
  const parsed = ItemSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Write the item in a few words." };
  const { stageId, label, priority } = parsed.data;
  const { error } = await createAdminClient().from("mess_check_items").insert({ stage_id: stageId, label, priority, sort: 99 });
  if (error?.code === "23505") return { ok: false, error: "That item is already on the list." };
  return result(error);
}

export async function retireCheckItem(id: string): Promise<ActionResult> {
  if (!(await requireWarden())) return NOT_WARDEN;
  const { error } = await createAdminClient().from("mess_check_items").update({ retired_at: new Date().toISOString() }).eq("id", id).is("retired_at", null);
  return result(error);
}

const DateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

export async function addClosure(date: string, reason: string): Promise<ActionResult> {
  if (!(await requireWarden())) return NOT_WARDEN;
  if (!DateSchema.safeParse(date).success) return { ok: false, error: "Choose a date." };
  // A past day can't be closed afterwards: that would wipe missed checks.
  if (date < campusNow().date) return { ok: false, error: "Only today or a later day can be marked closed." };
  const { mess } = await loadCheckSettings();
  const { error } = await createAdminClient().from("mess_closures").upsert({ mess, closed_date: date, reason: reason.trim().slice(0, 100) || null });
  return result(error);
}

export async function removeClosure(date: string): Promise<ActionResult> {
  if (!(await requireWarden())) return NOT_WARDEN;
  if (date < campusNow().date) return { ok: false, error: "Past days can't be changed." };
  const { mess } = await loadCheckSettings();
  const { error } = await createAdminClient().from("mess_closures").delete().eq("mess", mess).eq("closed_date", date);
  return result(error);
}
