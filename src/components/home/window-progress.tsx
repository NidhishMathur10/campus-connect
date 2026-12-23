import type { TicketStatus } from "@/config/statuses";
import { cn } from "@/lib/utils";

const STEPS = ["Sent", "Assigned", "Working", "Fixed"];
const REACHED: Record<TicketStatus, number> = {
  Submitted: 1, Reopened: 1, Assigned: 2, "In Progress": 3, Resolved: 4, Closed: 4, Merged: 1,
};

/** A complaint's progress as four windows lighting up, each with its word underneath. */
export function WindowProgress({ status }: { status: TicketStatus }) {
  const reached = REACHED[status] ?? 1;
  return (
    <ol className="grid grid-cols-4 gap-2" aria-label={`Progress: ${status}`}>
      {STEPS.map((step, i) => {
        const lit = i < reached;
        const current = i === reached - 1;
        return (
          <li key={step} aria-current={current ? "step" : undefined} className="min-w-0 text-center">
            <span className={cn("block h-4 rounded-sm border", lit ? "border-lit-line bg-lit" : "border-border bg-window")} />
            <span className={cn("mt-1 block text-xs", current ? "font-extrabold text-lit-text" : "text-text-muted")}>{step}</span>
          </li>
        );
      })}
    </ol>
  );
}
