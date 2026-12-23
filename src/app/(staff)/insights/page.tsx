import { IconTile, tileTone } from "@/components/common/icon-tile";
import { CountText } from "@/components/motion/count-text";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { CheckCircle2, Clock, Inbox, Lock, Star, Ticket } from "lucide-react";
import { PageHeader } from "@/components/common/page-header";
import { DailyLine, RankedBars, StatusBars } from "@/components/insights/charts";
import { Hotspots } from "@/components/insights/hotspots";
import { MODULE_LABELS } from "@/config/routing";
import { requireProfile } from "@/lib/auth";
import { checkEscalations } from "@/lib/escalations";
import { runSlaWatcher } from "@/lib/sla-watcher";
import { getInsights, getSecurityCounts, INSIGHT_WINDOWS, insightsModule, type InsightWindow } from "@/lib/insights";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Insights" };

function hoursLabel(h: number | null): string {
  if (h == null) return "—";
  if (h < 1) return `${Math.round(h * 60)}m`;
  if (h < 48) return `${h.toFixed(1)}h`;
  return `${(h / 24).toFixed(1)}d`;
}

function Panel({ title, subtitle, children, className }: { title: string; subtitle?: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn("min-w-0 animate-slide-up rounded-3xl border border-border bg-surface p-5 shadow-sm", className)}>
      <p className="eyebrow">{title}</p>
      {subtitle && <p className="mb-3 text-xs text-text-muted">{subtitle}</p>}
      <div className={subtitle ? "" : "mt-3"}>{children}</div>
    </section>
  );
}

function Pills<T extends string | number>({
  options,
  value,
  href,
}: {
  options: { value: T; label: string }[];
  value: T;
  href: (v: T) => string;
}) {
  return (
    <nav className="flex w-fit gap-1 rounded-full border border-border bg-surface p-1">
      {options.map((o) => (
        <Link
          key={String(o.value)}
          href={href(o.value)}
          className={cn(
            "rounded-full px-4 py-1.5 text-sm font-semibold whitespace-nowrap",
            o.value === value ? "bg-primary text-primary-fg" : "text-text-muted hover:bg-surface-2",
          )}
        >
          {o.label}
        </Link>
      ))}
    </nav>
  );
}

export default async function InsightsPage({ searchParams }: { searchParams: Promise<{ days?: string }> }) {
  const profile = await requireProfile(["warden", "dean"]);
  const sp = await searchParams;
  const viewer = { id: profile.id, role: profile.role, department: profile.department };
  const scopeModule = insightsModule(viewer);
  if (scopeModule === "forbidden") redirect("/");
  const days: InsightWindow = sp.days === "7" ? 7 : 30;

  await runSlaWatcher();
  await checkEscalations();
  const [data, security] = await Promise.all([
    getInsights(scopeModule, days),
    profile.role === "dean" ? getSecurityCounts(days) : Promise.resolve(null),
  ]);
  const { stats } = data;

  const qs = (d: number) => (d === 30 ? "/insights" : `/insights?days=${d}`);

  const cards = [
    { label: `Tickets (${days}d)`, value: String(stats.total), icon: Ticket, tone: "text-text" },
    { label: "Open now", value: String(stats.open), icon: Inbox, tone: "text-prio-high-fg" },
    { label: "Avg resolution", value: hoursLabel(stats.avgResolutionHours), icon: Clock, tone: "text-violet-fg" },
    { label: "Within SLA", value: stats.withinSlaPct == null ? "—" : `${stats.withinSlaPct}%`, icon: CheckCircle2, tone: "text-success-fg" },
    {
      label: "Student rating",
      value: stats.avgRating ? stats.avgRating.toFixed(1) : "—",
      icon: Star,
      tone: "text-warning-fg",
      hint: stats.ratedCount ? `${stats.ratedCount} rating${stats.ratedCount === 1 ? "" : "s"}` : "no ratings yet",
    },
  ];

  return (
    <>
      <PageHeader
        eyebrow={MODULE_LABELS[scopeModule]}
        title="Insights"
        description="Recurring issues, hotspots and how fast things get fixed."
        actions={
          <div className="flex flex-wrap gap-2">
            <Pills options={INSIGHT_WINDOWS.map((d) => ({ value: d, label: `Last ${d} days` }))} value={days} href={qs} />
          </div>
        }
      />

      <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {cards.map(({ label, value, icon, tone, hint }) => (
          <div key={label} className="animate-slide-up rounded-3xl border border-border bg-surface p-4 shadow-sm sm:p-5">
            <div className="flex items-start justify-between gap-2">
              <p className="eyebrow">{label}</p>
              <IconTile icon={icon} tone={tileTone(tone)} />
            </div>
            <p className={cn("mt-2 text-3xl font-extrabold", tone)}><CountText text={value} /></p>
            {hint && <p className="text-xs text-text-muted">{hint}</p>}
          </div>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-[1fr_1fr]">
        <Panel title="Hotspots" subtitle="Same room or place with the same problem 2+ times, or 3+ different rooms on one floor with the same problem (floor-level). Click one to see its tickets." className="lg:row-span-2">
          <Hotspots hotspots={data.hotspots} days={days} />
        </Panel>
        <Panel title="New tickets · last 14 days">
          <DailyLine data={data.daily} />
        </Panel>
        <Panel title={`Status breakdown · ${days} days`} subtitle="Includes Closed and Merged duplicates.">
          <StatusBars data={data.statusBreakdown} />
        </Panel>
        <Panel title={`By category · ${days} days`}>
          <RankedBars data={data.byCategory} />
        </Panel>
        <Panel title={`By building · ${days} days`}>
          <RankedBars data={data.byBuilding} />
        </Panel>
      </div>

      {security && (
        <Panel
          title={`Safety & Security · ${days} days`}
          subtitle="Aggregated counts only — individual safety reports are confidential and never shown as hotspots."
          className="mt-5"
        >
          <div className="grid gap-5 md:grid-cols-[220px_1fr]">
            <div className="grid grid-cols-3 gap-3 md:grid-cols-1">
              {[
                { label: "Reports", value: security.total },
                { label: "Open", value: security.open },
                { label: "Confidential", value: security.confidential },
              ].map((c) => (
                <div key={c.label} className="rounded-2xl bg-surface-2 p-3">
                  <p className="eyebrow flex items-center gap-1">{c.label === "Confidential" && <Lock className="size-3" />}{c.label}</p>
                  <p className="text-2xl font-extrabold text-text">{c.value}</p>
                </div>
              ))}
            </div>
            <RankedBars data={security.byCategory} />
          </div>
        </Panel>
      )}

      <Panel title="Department performance" subtitle={`Open = right now; other columns = tickets reported in the last ${days} days.`} className="mt-5">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="border-b border-border text-left">
              <tr>
                {["Department", "Open", "Tickets", "Avg resolution", "SLA breaches", "Reassignments", "Avg rating"].map((h) => (
                  <th key={h} className="eyebrow px-3 py-2">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.departments.map((d) => (
                <tr key={d.department} className="border-b border-border/60 last:border-0">
                  <td className="px-3 py-2.5 font-semibold text-text">{d.department}</td>
                  <td className="px-3 py-2.5">{d.open}</td>
                  <td className="px-3 py-2.5">{d.total}</td>
                  <td className="px-3 py-2.5">{hoursLabel(d.avgResolutionHours)}</td>
                  <td className={cn("px-3 py-2.5", d.slaBreaches > 0 && "font-bold text-danger-fg")}>{d.slaBreaches}</td>
                  <td className={cn("px-3 py-2.5", d.reassignments > 0 && "font-bold text-warning-fg")} title="Tickets moved to another staff member because the deadline was missed">{d.reassignments}</td>
                  <td className="px-3 py-2.5">{d.avgRating ? `★ ${d.avgRating.toFixed(1)}` : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </>
  );
}
