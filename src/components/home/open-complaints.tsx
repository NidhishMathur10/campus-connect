import Link from "next/link";
import { ChevronRight, Ticket } from "lucide-react";
import type { MyTicket } from "@/lib/tickets/queries";
import { HomeCard } from "./home-card";
import { WindowProgress } from "./window-progress";

const SHOWN = 3;

/** The student's open complaints on the home screen, newest activity first. */
export function OpenComplaints({ tickets }: { tickets: MyTicket[] }) {
  return (
    <HomeCard title="My open complaints" icon={Ticket} tone="violet" href="/tickets" linkLabel={tickets.length > SHOWN ? `View all ${tickets.length}` : "View all"}>
      {tickets.length === 0 ? (
        <p className="p-4 text-sm text-text-muted">
          <span className="block font-bold text-text">Nothing open. All good!</span>
          If something breaks, report it and follow it here.
        </p>
      ) : (
        <ul className="divide-y divide-border">
          {tickets.slice(0, SHOWN).map((t) => (
            <li key={t.id}>
              <Link href={`/tickets/${t.ticket_no}`} className="flex items-center gap-3 p-4 transition-colors hover:bg-surface-2">
                <span className="min-w-0 flex-1 space-y-2">
                  {/* A safety report's title is not shown here: others may see a student's home screen. */}
                  <span className="line-clamp-2 font-bold text-text">{t.is_confidential ? "Confidential report" : t.title}</span>
                  <span className="block font-mono text-xs text-text-muted">
                    {t.ticket_no}
                    {t.status === "Reopened" && " · Reopened"}
                    {t.status === "Resolved" && " · Please confirm it's fixed"}
                  </span>
                  <WindowProgress status={t.status} />
                </span>
                <ChevronRight className="size-4 shrink-0 text-text-muted" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </HomeCard>
  );
}
