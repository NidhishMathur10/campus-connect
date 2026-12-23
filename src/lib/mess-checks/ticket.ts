import "server-only";
import { MEAL_LABELS, MESS_BUILDING, MESS_LABELS, type Meal } from "@/config/mess";
import { dayLabel, type CheckedMess } from "@/config/mess-checks";
import { computeSlaDueAt, PRIORITIES, type Priority } from "@/config/routing";
import { autoAssignTicket, freshSlaWindow } from "@/lib/assignment";
import { notifyTicketCreated } from "@/lib/email/notify";
import { checkEscalations } from "@/lib/escalations";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Profile, Ticket } from "@/lib/types";

/** All failed items of one meal share one "Mess Food" ticket. The first failure creates it; later ones are added. */
export async function recordFailure({
  mealId,
  mess,
  date,
  meal,
  label,
  note,
  priority,
  member,
}: {
  mealId: string;
  mess: CheckedMess;
  date: string;
  meal: Meal;
  label: string;
  note: string;
  priority: Priority;
  member: Profile;
}): Promise<void> {
  const db = createAdminClient();
  const line = `${label}: ${note}`;
  const who = { actor_id: member.id, actor_name: member.full_name, actor_role: member.role };
  const { data: row } = await db.from("mess_check_meals").select("ticket_id").eq("id", mealId).single();
  let ticketId = row?.ticket_id as string | null;

  if (!ticketId) {
    const title = `Mess check failed: ${MEAL_LABELS[meal].toLowerCase()}, ${dayLabel(date)}`;
    const text = `${MESS_LABELS[mess]} ${MEAL_LABELS[meal].toLowerCase()} check.\n${line}`;
    const { data: ticket, error } = await db
      .from("tickets")
      .insert({
        module: "hostel",
        reporter_id: member.id,
        original_text: text,
        language: "en",
        english_text: text,
        title,
        summary: text,
        category: "Mess Food",
        department: "Mess In-charge",
        priority,
        ai_meta: { model: "manual", manual_entry: true, is_safety_hazard: false, mess_check: true },
        building: MESS_BUILDING[mess],
        status: "Submitted",
        sla_due_at: computeSlaDueAt("hostel", "Mess Food", priority).toISOString(),
      })
      .select("id")
      .single();
    if (error || !ticket) throw new Error(error?.message ?? "no ticket");

    // Two members can fail items at the same moment: only one ticket wins.
    const { data: claimed } = await db.from("mess_check_meals").update({ ticket_id: ticket.id }).eq("id", mealId).is("ticket_id", null).select("id");
    if (claimed?.length) {
      await db.from("ticket_events").insert({ ticket_id: ticket.id, ...who, type: "created", to_status: "Submitted", note: `Failed mess check. ${line}` });
      await autoAssignTicket(ticket.id, "created");
      await checkEscalations({ ticketId: ticket.id });
      notifyTicketCreated(ticket.id);
      return;
    }
    await db.from("tickets").delete().eq("id", ticket.id);
    const { data: again } = await db.from("mess_check_meals").select("ticket_id").eq("id", mealId).single();
    ticketId = again?.ticket_id as string;
  }

  const { data } = await db.from("tickets").select("*").eq("id", ticketId).single();
  const t = data as Ticket;
  const update: Record<string, unknown> = { original_text: `${t.original_text}\n${line}`, english_text: `${t.original_text}\n${line}`, summary: `${t.original_text}\n${line}` };
  const top = PRIORITIES.indexOf(priority) > PRIORITIES.indexOf(t.priority) ? priority : t.priority;
  if (top !== t.priority) {
    const due = computeSlaDueAt("hostel", "Mess Food", top).toISOString();
    Object.assign(update, { priority: top, sla_due_at: t.sla_due_at && t.sla_due_at < due ? t.sla_due_at : due });
  }
  const fixed = t.status === "Resolved" || t.status === "Closed";
  if (fixed) {
    Object.assign(update, { status: "Reopened", resolved_at: null, sla_due_at: computeSlaDueAt("hostel", "Mess Food", top).toISOString(), ...freshSlaWindow() });
  }
  const { error } = await db.from("tickets").update(update).eq("id", t.id);
  if (error) throw new Error(error.message);
  await db.from("ticket_events").insert({
    ticket_id: t.id,
    ...who,
    type: fixed ? "reopened" : "note",
    ...(fixed ? { from_status: t.status, to_status: "Reopened" } : {}),
    note: `Another check failed. ${line}`,
  });
  if (fixed) await autoAssignTicket(t.id, "reopened");
  await checkEscalations({ ticketId: t.id });
}
