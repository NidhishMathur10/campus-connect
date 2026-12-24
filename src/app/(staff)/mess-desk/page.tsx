import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { CheckCircle2, ClipboardX, Star, Ticket, XCircle } from "lucide-react";
import type { ReactNode } from "react";
import { PriorityBadge, StatusBadge } from "@/components/common/badges";
import { PageHeader } from "@/components/common/page-header";
import { InstallApp, PushToggle } from "@/components/push/push-controls";
import { FoodAlertPanel } from "@/components/mess-food/food-alert-panel";
import { FoodHistory } from "@/components/mess-food/food-history";
import { loadFoodHistory, loadOpenAlerts, sweepFoodAlerts } from "@/lib/mess-food/core";
import { MealMarkStamp } from "@/components/mess-checks/meal-mark";
import { MessTabs } from "@/components/mess-checks/mess-tabs";
import { ReadyButton } from "@/components/mess-checks/ready-button";
import { campusNow, MEAL_LABELS, MESS_LABELS } from "@/config/mess";
import { clockOf, dayLabel, isMessInCharge, shiftDate, type BoardMeal, type BoardStage } from "@/config/mess-checks";
import { ROLE_HOME } from "@/config/roles";
import { OPEN_STATUSES } from "@/config/statuses";
import { requireProfile } from "@/lib/auth";
import { staffLang } from "@/lib/i18n/server";
import { messText, translate } from "@/lib/i18n/staff";
import { loadCheckDays, loadCheckSettings } from "@/lib/mess-checks/core";
import { loadMenu, loadRatingsDashboard } from "@/lib/mess/core";
import { getBoardData } from "@/lib/tickets/staff-queries";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Mess" };

const serverNow = () => Date.now();

function Panel({ title, icon: Icon, tone, children }: { title: string; icon: typeof Ticket; tone: string; children: ReactNode }) {
  return (
    <section className="overflow-hidden rounded-lg border border-border bg-surface">
      <h2 className={cn("flex items-center gap-2 px-4 py-2.5 text-sm font-extrabold", tone)}>
        <Icon className="size-4" /> {title}
      </h2>
      {children}
    </section>
  );
}

/** The Mess In-charge's first screen: today's checks, open mess tickets, missed checks and ratings. */
export default async function MessDeskPage() {
  const profile = await requireProfile(["staff"]);
  if (!isMessInCharge(profile.role, profile.department)) redirect(`${ROLE_HOME[profile.role]}?denied=1`);
  const lang = await staffLang(profile);
  const t = (text: string, vars?: Record<string, string | number>) => translate(lang, text, vars);
  const now = serverNow();

  const { date, day } = campusNow();
  const week = Array.from({ length: day + 1 }, (_, i) => shiftDate(date, -i)); // Monday to today
  await sweepFoodAlerts();
  const settings = await loadCheckSettings();
  const [days, menu, board, openAlerts, foodHistory] = await Promise.all([
    loadCheckDays(week, { photos: "none" }),
    loadMenu(settings.mess),
    getBoardData({ id: profile.id, role: profile.role, department: profile.department }),
    loadOpenAlerts(),
    loadFoodHistory(),
  ]);
  const ratings = await loadRatingsDashboard(menu);

  const today = days?.[0];
  const overdue = (due: string | null, paused: string | null) => !paused && !!due && Date.parse(due) < now;
  const tickets = board.tickets
    .filter((x) => OPEN_STATUSES.includes(x.status))
    .sort((a, b) => Number(overdue(b.sla_due_at, b.sla_paused_at)) - Number(overdue(a.sla_due_at, a.sla_paused_at)) || (a.sla_due_at ?? "9").localeCompare(b.sla_due_at ?? "9"));
  const missed = (days ?? []).flatMap((d) =>
    d.meals.flatMap((m) => {
      const items = m.stages.flatMap((s) => s.items).filter((i) => i.state === "missed");
      return items.length ? [{ key: `${d.date}-${m.meal}`, date: d.date, meal: m.meal, items }] : [];
    }),
  );

  function stageRow(meal: BoardMeal, stage: BoardStage) {
    const done = stage.items.filter((i) => i.record).length;
    const failed = stage.items.filter((i) => i.record && !i.record.passed);
    const start = Date.parse(stage.start);
    const end = Date.parse(stage.end);
    const state = now >= end ? t("Closed for today") : now >= start ? t("Open now") : null;
    return (
      <div key={stage.id} className="space-y-2 border-t border-border px-4 py-3">
        <div className="flex items-baseline justify-between gap-3">
          <p className="text-sm font-extrabold text-text">{t(stage.name)}</p>
          <p className="text-xs font-semibold text-text-muted">{clockOf(stage.start)} – {clockOf(stage.end)}</p>
        </div>
        <p className="text-xs text-text-muted">
          {t("{d} of {n} checked", { d: done, n: stage.items.length })}
          {state && ` · ${state}`}
          {stage.opened && ` · ${t("Opened early by {n}", { n: stage.opened.by })}, ${clockOf(stage.opened.at)}`}
        </p>
        {failed.map((i) => (
          <p key={i.id} className="flex items-start gap-2 text-sm text-text">
            <XCircle className="mt-0.5 size-4 shrink-0 text-danger-fg" />
            <span>
              <span className="font-bold">{t(i.label)}</span>
              {i.record?.note && <span className="text-text-muted">: {i.record.note}</span>}
            </span>
          </p>
        ))}
        {now < start && done < stage.items.length && <ReadyButton meal={meal.meal} stageId={stage.id} />}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader eyebrow={t(MESS_LABELS[settings.mess])} title={t("Mess")} description={dayLabel(date, lang)} />
      <MessTabs active="overview" />
      <FoodAlertPanel alerts={openAlerts ?? []} />

      <h2 className="eyebrow mb-2">{t("Today's checks")}</h2>
      {!today ? (
        <p className="rounded-lg border border-border bg-surface p-4 text-sm font-semibold text-text">{t("Mess checks are not set up yet.")}</p>
      ) : today.closed ? (
        <p className="rounded-lg border border-border bg-surface p-4 text-sm font-semibold text-text">{t("The mess is marked closed today.")}</p>
      ) : (
        <div className="grid gap-3 lg:grid-cols-2 lg:items-start">
          {today.meals.map((m) => {
            const stages = m.stages.filter((s) => s.items.length);
            const items = stages.flatMap((s) => s.items);
            return (
              <section key={m.meal} className="overflow-hidden rounded-lg border border-border bg-surface">
                <div className="flex items-center justify-between gap-3 p-4">
                  <div>
                    <h3 className="text-lg font-extrabold text-text">{t(MEAL_LABELS[m.meal])}</h3>
                    <p className="text-sm text-text-muted">{items.length ? t("{d} of {n} checked", { d: items.filter((i) => i.record).length, n: items.length }) : t("Nothing to check")}</p>
                    {m.ticketNo && <Link href={`/staff?t=${m.ticketNo}`} className="text-sm font-bold text-accent-text hover:underline">{t("Ticket")} {m.ticketNo}</Link>}
                  </div>
                  <MealMarkStamp mark={m.mark} />
                </div>
                {stages.map((s) => stageRow(m, s))}
              </section>
            );
          })}
        </div>
      )}

      <div className="mt-5 grid gap-3 lg:grid-cols-2 lg:items-start">
        <Panel title={`${t("Open mess tickets")} · ${tickets.length}`} icon={Ticket} tone="bg-danger-bg text-danger-fg">
          {tickets.length === 0 ? (
            <p className="px-4 py-3 text-sm text-text-muted">{t("No open mess tickets.")}</p>
          ) : (
            <div className="divide-y divide-border">
              {tickets.map((x) => (
                <Link key={x.id} href={`/staff?t=${x.ticket_no}`} className="block space-y-1.5 px-4 py-3 hover:bg-surface-2">
                  <span className="block text-sm font-bold text-text">{messText(lang, x.title)}</span>
                  <span className="flex flex-wrap items-center gap-2 text-xs text-text-muted">
                    {x.ticket_no}
                    <StatusBadge status={x.status} />
                    <PriorityBadge priority={x.priority} />
                    {overdue(x.sla_due_at, x.sla_paused_at) && <span className="rounded-sm bg-danger-solid px-2 py-0.5 font-bold text-danger-solid-fg">{t("Overdue")}</span>}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </Panel>

        <Panel title={t("Missed this week")} icon={missed.length ? ClipboardX : CheckCircle2} tone="bg-warning-bg text-warning-fg">
          {missed.length === 0 ? (
            <p className="px-4 py-3 text-sm text-text-muted">{t("Nothing missed this week.")}</p>
          ) : (
            <ul className="divide-y divide-border">
              {missed.map((m) => (
                <li key={m.key} className="px-4 py-3">
                  <p className="text-sm font-bold text-text">{dayLabel(m.date, lang)} · {t(MEAL_LABELS[m.meal])} · {t("{n} missed", { n: m.items.length })}</p>
                  <p className="text-xs text-text-muted">{m.items.map((i) => t(i.label)).join(", ")}</p>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      <div className="mt-3">
        <FoodHistory rows={foodHistory} lang={lang} />
      </div>

      <div className="mt-3">
        <Panel title={t("Meal ratings · 30 days")} icon={Star} tone="bg-surface-accent text-text">
          <div className="grid grid-cols-3 gap-px bg-border sm:grid-cols-5">
            {[{ label: "Overall", avg: ratings.avg }, ...ratings.byMeal.map((m) => ({ label: MEAL_LABELS[m.meal] as string, avg: m.avg }))].map((r) => (
              <div key={r.label} className="bg-surface px-3 py-3 text-center">
                <p className="text-xs font-semibold text-text-muted">{t(r.label)}</p>
                <p className="text-2xl font-extrabold text-text">{r.avg == null ? "–" : r.avg.toFixed(1)}</p>
              </div>
            ))}
            {/* Fills the sixth cell of the phone grid. */}
            <Link href="/mess-menu?tab=ratings" className="flex items-center justify-center bg-surface px-3 py-3 text-center text-sm font-bold text-accent-text hover:underline sm:col-span-5">
              {t("See all ratings")}
            </Link>
          </div>
        </Panel>
      </div>

      <div className="mt-5 space-y-3">
        <PushToggle audience="staff" lang={lang} />
        <InstallApp lang={lang} />
      </div>
    </div>
  );
}
