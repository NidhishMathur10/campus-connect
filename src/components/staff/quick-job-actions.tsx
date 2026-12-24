"use client";

import { useEffect } from "react";
import { JobActions } from "@/components/jobs/job-actions";
import { useJobs } from "@/components/jobs/jobs-provider";
import { toJobTicket } from "@/lib/jobs/to-job";
import type { Ticket } from "@/lib/types";

const OPEN_FOR_WORK = ["Submitted", "Assigned", "In Progress", "Reopened"];

/**
 * The big Start / Done / Need help buttons on the ticket board, for the Mess In-charge (who has no My Jobs).
 * Must sit inside <JobsProvider>.
 */
export function QuickJobActions({ ticket, followers, onAction }: { ticket: Ticket; followers: number; onAction?: () => void }) {
  const { applyPatch, onServerData } = useJobs();
  // Fresh data from the server: forget the local "just did this" patch once it has been saved.
  useEffect(() => onServerData(), [ticket.updated_at, onServerData]);
  const job = applyPatch(toJobTicket(ticket, followers));
  if (!job || !OPEN_FOR_WORK.includes(job.status)) return null;
  return <JobActions job={job} onAction={onAction} />;
}
