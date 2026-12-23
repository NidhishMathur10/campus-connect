import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PageHeader } from "@/components/common/page-header";
import { CheckRow } from "@/components/mess-checks/check-row";
import { MemberBoard } from "@/components/mess-checks/member-board";
import { campusNow, formatClock, MEAL_LABELS, MESS_LABELS, messForStudent } from "@/config/mess";
import { dayLabel, shiftDate } from "@/config/mess-checks";
import { requireProfile } from "@/lib/auth";
import { loadMenu } from "@/lib/mess/core";
import { isCommitteeMember, loadCheckDays, loadCheckSettings } from "@/lib/mess-checks/core";

export const metadata: Metadata = { title: "Mess checks" };

/** Committee members only: today's checklist and the last few days. */
export default async function MemberChecksPage() {
  const profile = await requireProfile(["student"]);
  const settings = await loadCheckSettings();
  if (messForStudent(profile.hostel, profile.wing) !== settings.mess || !(await isCommitteeMember(profile.id, settings.mess))) redirect("/hostel/mess");

  const { date, day } = campusNow();
  const dates = [0, -1, -2, -3].map((d) => shiftDate(date, d));
  const [days, menu] = await Promise.all([loadCheckDays(dates, { viewerId: profile.id, photos: "own" }), loadMenu(settings.mess)]);
  if (!days) redirect("/hostel/mess");
  const [today, ...past] = days;
  const menus = Object.fromEntries(settings.meals.map((m) => [m, menu.grid[day][m].map((i) => i.name).join(", ")]));
  const starts = Object.fromEntries(settings.meals.map((m) => [m, formatClock(menu.timings[m].start)]));

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader eyebrow={MESS_LABELS[settings.mess]} title="Mess checks" description="Each item needs a photo taken now. Any committee member can do any open item." />
      {today.closed ? (
        <p className="rounded-lg border border-border bg-surface p-4 font-semibold text-text">The mess is marked closed today{today.closed.reason ? `: ${today.closed.reason}` : "."}</p>
      ) : (
        <MemberBoard meals={today.meals} menus={menus} starts={starts} />
      )}

      <h2 className="eyebrow mt-8 mb-3">Earlier days</h2>
      <div className="space-y-2">
        {past.flatMap((d) =>
          d.meals.map((m) => {
            const items = m.stages.flatMap((s) => s.items).filter((i) => i.state !== "off");
            if (!items.length) return [];
            const done = items.filter((i) => i.record).length;
            return (
              <details key={`${d.date}:${m.meal}`} className="rounded-lg border border-border bg-surface">
                <summary className="cursor-pointer p-4 text-sm font-bold text-text">
                  {dayLabel(d.date)} · {MEAL_LABELS[m.meal]} · {done} of {items.length} checked
                  {m.mark?.kind === "problem" && <span className="text-warning-fg"> · problem found</span>}
                </summary>
                <ul className="divide-y divide-border border-t border-border">
                  {items.map((i) => <CheckRow key={i.id} item={i} />)}
                </ul>
              </details>
            );
          }),
        )}
      </div>
    </div>
  );
}
