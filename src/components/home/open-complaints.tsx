import Link from "next/link";
import { ChevronRight, PartyPopper } from "lucide-react";
import { StatusBadge } from "@/components/common/badges";
import type { MyTicket } from "@/lib/tickets/queries";

const SHOWN = 3;

/** The student's open complaints on the home screen, newest activity first. */
export function OpenComplaints({ tickets }: { tickets: MyTicket[] }) {
  return (
    <section aria-labelledby="open-complaints" className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <h2 id="open-complaints" className="text-lg font-extrabold tracking-tight text-text">My open complaints</h2>
        <Link href="/tickets" className="py-1 text-sm font-bold text-accent-text hover:underline">
          {tickets.length > SHOWN ? `See all ${tickets.length}` : "See all"}
        </Link>
      </div>

      {tickets.length === 0 ? (
        <div className="flex items-center gap-4 rounded-lg border border-dashed border-border bg-surface p-4">
          <span className="grid size-11 shrink-0 place-items-center rounded-md bg-success-bg text-success-fg"><PartyPopper className="size-5" /></span>
          <p className="text-sm text-text-muted">
            <span className="block font-bold text-text">Nothing open. All good!</span>
            If something breaks, report it and follow it here.
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-surface">
          {tickets.slice(0, SHOWN).map((t) => (
            <li key={t.id}>
              <Link href={`/tickets/${t.ticket_no}`} className="flex items-center gap-3 p-4 transition-colors hover:bg-surface-2">
                <span className="min-w-0 flex-1 space-y-1">
                  {/* A safety report's title is not shown here: others may see a student's home screen. */}
                  <span className="line-clamp-2 font-bold text-text">{t.is_confidential ? "Confidential report" : t.title}</span>
                  <span className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={t.status} className="rounded-sm" />
                    <span className="font-mono text-xs text-text-muted">{t.ticket_no}</span>
                  </span>
                </span>
                <ChevronRight className="size-4 shrink-0 text-text-muted" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
