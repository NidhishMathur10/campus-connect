import { Day, T } from "@/components/i18n/lang";
import Link from "next/link";
import { MEAL_LABELS } from "@/config/mess";
import { clockOf, HISTORY_DAYS, shiftDate } from "@/config/mess-checks";
import type { CheckDay } from "@/lib/mess-checks/core";
import { CheckRow } from "./check-row";
import { MealMarkStamp } from "./meal-mark";

/** Read-only history, newest first: every item with who, when, result and photo, including missed ones. */
export function HistoryView({ days, end, today }: { days: CheckDay[]; end: string; today: string }) {
  const newer = shiftDate(end, HISTORY_DAYS);
  return (
    <div className="space-y-6">
      {days.map((d) => {
        const meals = d.meals
          .map((m) => ({ ...m, stages: m.stages.map((s) => ({ ...s, items: s.items.filter((i) => i.state !== "off") })).filter((s) => s.items.length) }))
          .filter((m) => m.stages.length);
        const missed = meals.flatMap((m) => m.stages.flatMap((s) => s.items)).filter((i) => i.state === "missed").length;
        return (
          <section key={d.date} className="space-y-3">
            <h2 className="text-lg font-extrabold text-text">
              <Day date={d.date} />
              {missed > 0 && <span className="ml-2 text-sm font-bold text-danger-fg"><T k="{n} missed" v={{ n: missed }} /></span>}
            </h2>
            {d.closed && <p className="rounded-lg border border-border bg-surface p-4 text-sm font-semibold text-text"><T k="Mess closed" />{d.closed.reason ? `: ${d.closed.reason}` : ""}</p>}
            {!d.closed && !meals.length && <p className="text-sm text-text-muted"><T k="No checks on this day." /></p>}
            <div className="grid gap-3 lg:grid-cols-2 lg:items-start">
              {meals.map((m) => (
                <div key={m.meal} className="overflow-hidden rounded-lg border border-border bg-surface">
                  <div className="flex items-center justify-between gap-3 p-4">
                    <div>
                      <h3 className="font-extrabold text-text"><T k={MEAL_LABELS[m.meal]} /></h3>
                      {m.ticketNo && <Link href={`/staff?t=${m.ticketNo}`} className="text-sm font-bold text-accent-text hover:underline"><T k="Ticket" /> {m.ticketNo}</Link>}
                    </div>
                    <MealMarkStamp mark={m.mark} />
                  </div>
                  {m.stages.map((s) => (
                    <div key={s.id} className="border-t border-border">
                      <p className="flex justify-between bg-surface-accent px-4 py-2 text-xs font-bold text-text-muted">
                        <span className="text-text"><T k={s.name} /></span>
                        <span>
                          {s.opened && <><T k="Opened early by {n}" v={{ n: s.opened.by }} /> · </>}
                          {clockOf(s.start)} – {clockOf(s.end)}
                        </span>
                      </p>
                      <ul className="divide-y divide-border">
                        {s.items.map((i) => <CheckRow key={i.id} item={i} />)}
                      </ul>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </section>
        );
      })}
      <div className="flex justify-between gap-3 text-sm font-bold">
        <Link href={`/mess-checks?end=${shiftDate(end, -HISTORY_DAYS)}`} className="text-accent-text hover:underline"><T k="← Older" /></Link>
        {end < today && <Link href={newer >= today ? "/mess-checks" : `/mess-checks?end=${newer}`} className="text-accent-text hover:underline"><T k="Newer →" /></Link>}
      </div>
    </div>
  );
}
