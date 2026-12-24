import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { Ticket } from "@/lib/types";
import { toJobTicket } from "./to-job";
import type { JobsData } from "./types";

export { toJobTicket };

const ACTIVE_STATUSES = ["Assigned", "In Progress", "Reopened"];

/** Midnight today in India (the college's time zone), as an ISO string. */
function startOfTodayIST(): string {
  const ist = new Date(Date.now() + 5.5 * 3600_000);
  ist.setUTCHours(0, 0, 0, 0);
  return new Date(ist.getTime() - 5.5 * 3600_000).toISOString();
}

export async function followerCountsFor(ids: string[]): Promise<Map<string, number>> {
  const counts = new Map<string, number>();
  if (ids.length === 0) return counts;
  const supabase = await createClient();
  const { data } = await supabase.from("ticket_followers").select("ticket_id").in("ticket_id", ids);
  for (const row of data ?? []) counts.set(row.ticket_id, (counts.get(row.ticket_id) ?? 0) + 1);
  return counts;
}

/** The tickets assigned to this person (their own session, so RLS applies as well). */
export async function getMyJobs(userId: string): Promise<JobsData> {
  const supabase = await createClient();
  const [activeRes, doneRes] = await Promise.all([
    supabase
      .from("tickets")
      .select("*")
      .eq("assigned_to", userId)
      .in("status", ACTIVE_STATUSES)
      .limit(200),
    supabase
      .from("tickets")
      .select("*")
      .eq("assigned_to", userId)
      .in("status", ["Resolved", "Closed"])
      .gte("resolved_at", startOfTodayIST())
      .order("resolved_at", { ascending: false })
      .limit(100),
  ]);
  if (activeRes.error) console.error("[getMyJobs]", activeRes.error.message);
  if (doneRes.error) console.error("[getMyJobs] done", doneRes.error.message);

  const active = (activeRes.data ?? []) as Ticket[];
  const done = (doneRes.data ?? []) as Ticket[];
  const counts = await followerCountsFor([...active, ...done].map((t) => t.id));
  return {
    active: active.map((t) => toJobTicket(t, counts.get(t.id) ?? 0)),
    doneToday: done.map((t) => toJobTicket(t, counts.get(t.id) ?? 0)),
    serverNow: Date.now(),
  };
}

