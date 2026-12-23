import Link from "next/link";
import { CheckCircle2, ClipboardX, Siren } from "lucide-react";
import { PriorityBadge } from "@/components/common/badges";
import { campusNow, MEAL_LABELS } from "@/config/mess";
import { shiftDate } from "@/config/mess-checks";
import { WARDEN_AFTER_MIN } from "@/config/mess-food";
import { loadOpenAlerts, sweepFoodAlerts } from "@/lib/mess-food/core";
import { OPEN_STATUSES } from "@/config/statuses";
import { formatLocation } from "@/lib/format";
import { loadCheckDays } from "@/lib/mess-checks/core";
import type { BoardTicket } from "@/lib/tickets/staff-queries";
import { cn } from "@/lib/utils";

const SHOWN = 6;
const serverNow = () => Date.now();

/** Missed committee checks today and yesterday; empty if the feature isn't set up or anything fails. */
async function missedChecks() {
  try {
    const today = campusNow().date;
    const days = (await loadCheckDays([today, shiftDate(today, -1)], { photos: "none" })) ?? [];
    return days.flatMap((d) =>
      d.meals.flatMap((m) => {
        const count = m.stages.flatMap((s) => s.items).filter((i) => i.state === "missed").length;
        return count ? [{ key: `${d.date}-${m.meal}`, when: d.date === today ? "Today" : "Yesterday", meal: MEAL_LABELS[m.meal], count }] : [];
      }),
    );
  } catch (err) {
    console.error("[needs-attention]", err);
    return [];
  }
}

/** "Food finished" alerts open too long. Empty if not set up or anything fails. */
async function lateFoodAlerts(now: number) {
  try {
    await sweepFoodAlerts();
    return ((await loadOpenAlerts()) ?? []).filter((a) => now - Date.parse(a.started_at) >= WARDEN_AFTER_MIN * 60_000);
  } catch (err) {
    console.error("[needs-attention] food", err);
    return [];
  }
}

/** The top of the warden's first screen: urgent and overdue tickets, then missed mess checks. */
export async function NeedsAttention({ tickets }: { tickets: BoardTicket[] }) {
  const now = serverNow();
  const overdue = (t: BoardTicket) => !t.sla_paused_at && !!t.sla_due_at && Date.parse(t.sla_due_at) < now;
  const hot = tickets
    .filter((t) => OPEN_STATUSES.includes(t.status) && (t.priority === "Urgent" || overdue(t)))
    .sort((a, b) => Number(overdue(b)) - Number(overdue(a)) || (a.sla_due_at ?? "9").localeCompare(b.sla_due_at ?? "9"));
  const [missed, food] = await Promise.all([missedChecks(), lateFoodAlerts(now)]);

  const foodBanner = food.map((a) => (
    <Link key={a.id} href="/mess-checks?tab=food" className="mb-3 block rounded-lg border-2 border-danger-fg bg-danger-bg p-4 text-danger-fg">
      <span className="block font-extrabold">Food finished · {MEAL_LABELS[a.meal]} · not fixed after {Math.round((now - Date.parse(a.started_at)) / 60_000)} min</span>
      <span className="block text-sm font-semibold">{a.reporters.length} {a.reporters.length === 1 ? "student" : "students"} · {a.reporters.map((r) => r.name).join(", ")}</span>
    </Link>
  ));

  if (!hot.length && !missed.length) {
    if (food.length) return <div className="mb-5">{foodBanner}</div>;
    return (
      <p className="mb-5 flex items-center gap-2 rounded-lg border border-border bg-surface p-4 text-sm font-semibold text-text">
        <CheckCircle2 className="size-5 text-success-fg" /> Nothing urgent, overdue or missed.
      </p>
    );
  }

  const row = (t: BoardTicket) => (
    // A full page load, so the board opens this ticket even though you are already on it.
    <a key={t.id} href={`/staff?t=${t.ticket_no}`} className="flex items-center gap-3 px-4 py-3 hover:bg-surface-2">
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-bold text-text">{t.title}</span>
        <span className="block truncate text-xs text-text-muted">
          {t.ticket_no} · {formatLocation(t)}
        </span>
      </span>
      {overdue(t) && <span className="shrink-0 rounded-sm bg-danger-solid px-2 py-0.5 text-xs font-bold text-danger-solid-fg">Overdue</span>}
      <PriorityBadge priority={t.priority} />
    </a>
  );

  return (
    <>
    {foodBanner}
    <div className={cn("mb-5 grid gap-3 lg:items-start", hot.length > 0 && missed.length > 0 && "lg:grid-cols-[2fr_1fr]")}>
      {hot.length > 0 && (
        <section className="overflow-hidden rounded-lg border border-danger-fg/30 bg-surface">
          <h2 className="flex items-center gap-2 bg-danger-bg px-4 py-2.5 text-sm font-extrabold text-danger-fg">
            <Siren className="size-4" /> Urgent and overdue · {hot.length}
          </h2>
          <div className="divide-y divide-border">{hot.slice(0, SHOWN).map(row)}</div>
          {hot.length > SHOWN && (
            <details className="border-t border-border">
              <summary className="cursor-pointer px-4 py-2.5 text-sm font-bold text-accent-text">{hot.length - SHOWN} more</summary>
              <div className="divide-y divide-border">{hot.slice(SHOWN).map(row)}</div>
            </details>
          )}
        </section>
      )}
      {missed.length > 0 && (
        <section className="overflow-hidden rounded-lg border border-border bg-surface">
          <h2 className="flex items-center gap-2 bg-warning-bg px-4 py-2.5 text-sm font-extrabold text-warning-fg">
            <ClipboardX className="size-4" /> Missed mess checks
          </h2>
          <ul className="divide-y divide-border">
            {missed.map((m) => (
              <li key={m.key}>
                <Link href="/mess-checks" className="flex justify-between gap-3 px-4 py-3 text-sm hover:bg-surface-2">
                  <span className="font-bold text-text">{m.when} · {m.meal}</span>
                  <span className="text-text-muted">{m.count} missed</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
    </>
  );
}
