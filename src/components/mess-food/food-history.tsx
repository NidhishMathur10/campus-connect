import { MEAL_LABELS } from "@/config/mess";
import { clockOf, dayLabel } from "@/config/mess-checks";
import { etaLabel, FOOD_HISTORY_DAYS } from "@/config/mess-food";
import { translate, type Lang } from "@/lib/i18n/staff";
import type { FoodAlertFull, Reporter } from "@/lib/mess-food/core";

const minutes = (from: string, to: string) => Math.max(0, Math.round((Date.parse(to) - Date.parse(from)) / 60_000));

export function ReporterList({ reporters, lang }: { reporters: Reporter[]; lang: Lang }) {
  return (
    <ul className="mt-1 space-y-0.5 text-sm text-text">
      {reporters.map((r) => (
        <li key={r.id}>
          <span className="font-semibold">{r.name}</span> <span className="text-text-muted">{r.roll_no}{r.first ? ` · ${translate(lang, "first to report")}` : ""}</span>
        </li>
      ))}
    </ul>
  );
}

/** Past alerts with their wait times. For the Mess In-charge and the warden only (it names reporters). */
export function FoodHistory({ rows, lang }: { rows: FoodAlertFull[] | null; lang: Lang }) {
  const t = (text: string, vars?: Record<string, string | number>) => translate(lang, text, vars);
  if (rows === null) return <p className="rounded-lg border border-border bg-surface p-4 text-sm font-semibold text-text">{t("Food alerts are not set up yet. Run supabase/mess-food.sql.")}</p>;
  const waits = rows.filter((r) => r.resolution === "back").map((r) => minutes(r.started_at, r.resolved_at!));
  return (
    <section className="overflow-hidden rounded-lg border border-border bg-surface">
      <div className="flex flex-wrap items-baseline justify-between gap-2 bg-surface-accent px-4 py-2.5">
        <h2 className="text-sm font-extrabold text-text">{t("Food finished · last {n} days", { n: FOOD_HISTORY_DAYS })}</h2>
        {waits.length > 0 && <p className="text-sm font-bold text-text">{t("Average wait: {n} min", { n: Math.round(waits.reduce((a, b) => a + b, 0) / waits.length) })}</p>}
      </div>
      {rows.length === 0 && <p className="px-4 py-3 text-sm text-text-muted">{t("No alerts.")}</p>}
      <div className="divide-y divide-border">
        {rows.map((r) => (
          <details key={r.id} className="px-4 py-3">
            <summary className="cursor-pointer text-sm text-text">
              <span className="font-bold">{dayLabel(r.meal_date, lang)} · {t(MEAL_LABELS[r.meal])} · {clockOf(r.started_at)}</span>
              <span className="block text-xs text-text-muted">
                {r.reporters.length === 1 ? t("1 student") : t("{n} students", { n: r.reporters.length })}
                {" · "}
                {r.replied_at ? t("replied in {n} min, promised {e} min", { n: minutes(r.started_at, r.replied_at), e: etaLabel(r.eta_minutes ?? 0) }) : t("no reply")}
                {" · "}
                {r.resolution === "back" ? t("food back after {n} min", { n: minutes(r.started_at, r.resolved_at!) }) : r.resolution === "false_alarm" ? t("false alarm") : t("not confirmed")}
              </span>
            </summary>
            <ReporterList reporters={r.reporters} lang={lang} />
          </details>
        ))}
      </div>
    </section>
  );
}
