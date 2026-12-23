"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Loader2, UtensilsCrossed } from "lucide-react";
import { toast } from "sonner";
import { useLang, useT } from "@/components/i18n/lang";
import { Button } from "@/components/ui/button";
import { MEAL_LABELS } from "@/config/mess";
import { clockOf } from "@/config/mess-checks";
import { ETA_CHOICES, etaLabel } from "@/config/mess-food";
import { closeFoodAlert, replyFoodAlert } from "@/lib/mess-food/actions";
import type { FoodAlertFull } from "@/lib/mess-food/core";
import type { ActionResult } from "@/lib/tickets/actions";
import { cn } from "@/lib/utils";
import { ReporterList } from "./food-history";

/** The Mess In-charge's live alert: say how long, then "Food is back". Checks for new alerts every 20s. */
export function FoodAlertPanel({ alerts }: { alerts: FoodAlertFull[] }) {
  const router = useRouter();
  const t = useT();
  const lang = useLang();
  const [pending, start] = useTransition();
  const [confirm, setConfirm] = useState<string | null>(null);
  useEffect(() => {
    const id = setInterval(() => !document.hidden && router.refresh(), 20_000);
    return () => clearInterval(id);
  }, [router]);

  const run = (action: () => Promise<ActionResult>) =>
    start(async () => {
      const res = await action();
      if (!res.ok) toast.error(t(res.error));
      setConfirm(null);
    });

  return (
    <>
      {alerts.map((a) => (
        <section key={a.id} className="mb-5 space-y-3 overflow-hidden rounded-lg border-2 border-danger-fg bg-surface pb-4" aria-live="assertive">
          <div className="bg-danger-bg px-4 py-3 text-danger-fg">
            <h2 className="flex items-center gap-2 text-lg font-extrabold"><UtensilsCrossed className="size-5" /> {t("Food finished")} · {t(MEAL_LABELS[a.meal])}</h2>
            <p className="text-sm font-semibold">{a.reporters.length === 1 ? t("1 student") : t("{n} students", { n: a.reporters.length })} · {t("since {t}", { t: clockOf(a.started_at) })}</p>
          </div>
          <div className="px-4">
            <p className="mb-2 text-sm font-bold text-text">{a.eta_minutes ? t("You said about {n} minutes.", { n: etaLabel(a.eta_minutes) }) : t("How long until more food?")}</p>
            <div className="grid grid-cols-3 gap-2">
              {ETA_CHOICES.map((e) => (
                <Button key={e} type="button" variant={a.eta_minutes === e ? "default" : "outline"} className={cn("h-14 text-base font-extrabold")} disabled={pending} onClick={() => run(() => replyFoodAlert(a.id, e))}>
                  {etaLabel(e)} {t("min")}
                </Button>
              ))}
            </div>
          </div>
          <div className="space-y-2 px-4">
            <Button type="button" className="h-14 w-full text-base font-extrabold" disabled={pending} onClick={() => run(() => closeFoodAlert(a.id, "back"))}>
              {pending ? <Loader2 className="animate-spin" /> : <CheckCircle2 />} {t("Food is back")}
            </Button>
            {confirm === a.id ? (
              <div className="grid grid-cols-2 gap-2">
                <Button type="button" variant="outline" className="h-11" disabled={pending} onClick={() => setConfirm(null)}>{t("Cancel")}</Button>
                <Button type="button" variant="outline" className="h-11 text-danger-fg" disabled={pending} onClick={() => run(() => closeFoodAlert(a.id, "false_alarm"))}>{t("Yes, false alarm")}</Button>
              </div>
            ) : (
              <Button type="button" variant="ghost" className="h-11 w-full" disabled={pending} onClick={() => setConfirm(a.id)}>{t("False alarm")}</Button>
            )}
          </div>
          <details className="px-4">
            <summary className="cursor-pointer text-sm font-bold text-accent-text">{t("Who reported it")}</summary>
            <ReporterList reporters={a.reporters} lang={lang} />
          </details>
        </section>
      ))}
    </>
  );
}
