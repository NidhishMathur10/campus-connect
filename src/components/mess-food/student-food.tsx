"use client";

import { useEffect, useState, useTransition } from "react";
import { BellRing, CheckCircle2, Loader2, UtensilsCrossed } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { MEAL_LABELS } from "@/config/mess";
import { etaLabel } from "@/config/mess-food";
import { getStudentFood, reportFoodFinished } from "@/lib/mess-food/actions";
import type { StudentFood } from "@/lib/mess-food/core";

/** "Food finished" for students of the mess. Hidden outside meal times. No names, only a count. */
export function StudentFoodCard({ initial }: { initial: StudentFood }) {
  const [food, setFood] = useState(initial);
  const [pending, start] = useTransition();
  // A fresh server value (after an action or navigation) replaces the polled one.
  const [seen, setSeen] = useState(initial);
  if (seen !== initial) {
    setSeen(initial);
    setFood(initial);
  }
  useEffect(() => {
    const id = setInterval(async () => {
      if (document.hidden) return;
      const next = await getStudentFood().catch(() => null);
      if (next) setFood(next);
    }, 30_000);
    return () => clearInterval(id);
  }, []);

  const send = () =>
    start(async () => {
      const res = await reportFoodFinished();
      if (!res.ok) return void toast.error(res.error);
      toast.success("Sent to the mess in-charge.");
      setFood((await getStudentFood()) ?? food);
    });

  const { open } = food;
  if (!open && !food.canReport && !food.back) return null;

  return (
    <section className="space-y-3 rounded-lg border border-border bg-surface p-4" aria-live="polite">
      {open ? (
        <>
          <div className="rounded-lg bg-warning-bg p-3 text-warning-fg">
            <p className="flex items-center gap-2 font-extrabold"><UtensilsCrossed className="size-5" /> Food finished · {MEAL_LABELS[open.meal]}</p>
            <p className="text-sm font-semibold">
              {open.count} {open.count === 1 ? "student" : "students"} · {open.eta ? `More in about ${etaLabel(open.eta)} minutes` : "Waiting for the mess in-charge"}
            </p>
          </div>
          {open.joined ? (
            <p className="text-sm font-semibold text-text-muted">You have reported it.</p>
          ) : (
            <Button type="button" className="h-12 w-full font-extrabold" disabled={pending} onClick={send}>
              {pending && <Loader2 className="animate-spin" />} Me too
            </Button>
          )}
        </>
      ) : (
        <>
          {food.back && <p className="flex items-center gap-2 rounded-lg bg-success-bg p-3 font-extrabold text-success-fg"><CheckCircle2 className="size-5" /> Food is back</p>}
          {food.canReport && (
            <Button type="button" variant="outline" className="h-12 w-full font-extrabold" disabled={pending} onClick={send}>
              {pending ? <Loader2 className="animate-spin" /> : <BellRing />} Food finished
            </Button>
          )}
        </>
      )}
    </section>
  );
}
