import { messText } from "@/lib/i18n/staff";
import type { Ticket } from "@/lib/types";
import type { JobTicket } from "./types";

/** Strips a ticket down to what the simple view shows. Confidential cases keep almost nothing. */
export function toJobTicket(t: Ticket, followers: number): JobTicket {
  const confidential = t.is_confidential;
  // Mess check titles have a fixed Hindi form, date included: never the AI translation (it kept the date in English).
  const auto = messText("hi", t.title ?? "");
  const hindi = (t.ai_meta as { title_hi?: unknown } | null)?.title_hi;
  return {
    id: t.id,
    ticket_no: t.ticket_no,
    status: t.status,
    priority: t.priority,
    category: t.category,
    module: t.module,
    title: confidential ? null : t.title,
    title_hi: confidential ? null : auto !== t.title ? auto : typeof hindi === "string" ? hindi : null,
    building: t.building,
    floor: t.floor,
    room_no: confidential ? null : t.room_no,
    spot: t.spot,
    machine_id: confidential ? null : t.machine_id,
    photo_url: confidential ? null : t.photo_url,
    sla_due_at: t.sla_due_at,
    sla_paused_at: t.sla_paused_at,
    waiting_reason: confidential ? null : t.waiting_reason,
    confidential,
    reopen_count: t.reopen_count,
    affected: confidential ? 1 : 1 + followers,
    resolved_at: t.resolved_at,
  };
}
