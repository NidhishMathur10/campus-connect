"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { MEAL_LABELS, type Meal } from "@/config/mess";
import { clockOf, type BoardMeal } from "@/config/mess-checks";
import { submitCheck } from "@/lib/mess-checks/actions";
import { cn } from "@/lib/utils";
import { CameraCapture } from "./camera-capture";
import { CheckRow } from "./check-row";
import { MealMarkStamp } from "./meal-mark";

function CheckForm({ meal, itemId, onClose }: { meal: Meal; itemId: string; onClose: () => void }) {
  const [photo, setPhoto] = useState<Blob | null>(null);
  const [result, setResult] = useState<"pass" | "fail" | null>(null);
  const [note, setNote] = useState("");
  const [pending, start] = useTransition();

  function save() {
    if (!photo || !result) return;
    const form = new FormData();
    form.set("meal", meal);
    form.set("itemId", itemId);
    form.set("passed", result);
    form.set("note", note);
    form.set("photo", photo, "check.jpg");
    start(async () => {
      const res = await submitCheck(form);
      if (!res.ok) return void toast.error(res.error);
      toast.success(result === "pass" ? "Saved." : "Saved. A ticket has gone to the mess in-charge.");
      onClose();
    });
  }

  return (
    <div className="space-y-3 rounded-lg border border-border bg-surface-2 p-3">
      <CameraCapture onPhoto={setPhoto} />
      <div role="radiogroup" aria-label="Result" className="grid grid-cols-2 gap-2">
        {(["pass", "fail"] as const).map((v) => (
          <button
            key={v}
            type="button"
            role="radio"
            aria-checked={result === v}
            onClick={() => setResult(v)}
            className={cn(
              "h-11 rounded-lg border-2 text-sm font-extrabold",
              result !== v ? "border-border bg-surface text-text" : v === "pass" ? "border-success-fg bg-success-bg text-success-fg" : "border-danger-fg bg-danger-bg text-danger-fg",
            )}
          >
            {v === "pass" ? "✓ Pass" : "✕ Fail"}
          </button>
        ))}
      </div>
      <Textarea value={note} onChange={(e) => setNote(e.target.value)} maxLength={500} rows={2} aria-label="Note" placeholder={result === "fail" ? "What is wrong? (required)" : "Note (optional)"} />
      <div className="flex gap-2">
        <Button type="button" variant="ghost" onClick={onClose} disabled={pending}>Cancel</Button>
        <Button type="button" className="flex-1" onClick={save} disabled={pending || !photo || !result || (result === "fail" && note.trim().length < 3)}>
          {pending && <Loader2 className="animate-spin" />} Save check
        </Button>
      </div>
    </div>
  );
}

/** Today's checklist for a committee member: any member can do any open item. */
export function MemberBoard({ meals, menus, starts, ticketBase = "/tickets/" }: { meals: BoardMeal[]; menus: Record<string, string>; starts: Record<string, string>; ticketBase?: string }) {
  const router = useRouter();
  const [open, setOpen] = useState<string | null>(null);
  // Windows open and close while the page is open, and other members tick items off.
  useEffect(() => {
    if (open) return;
    const id = setInterval(() => router.refresh(), 60_000);
    return () => clearInterval(id);
  }, [open, router]);

  return (
    <div className="space-y-4">
      {/* A meal with nothing on its list (e.g. the day an item was added) is left out. */}
      {!meals.some((m) => m.stages.some((s) => s.items.length)) && <p className="rounded-lg border border-border bg-surface p-4 font-semibold text-text">Nothing to check today.</p>}
      {meals.filter((m) => m.stages.some((s) => s.items.length)).map((m) => (
        <section key={m.meal} className="overflow-hidden rounded-lg border border-border bg-surface">
          <div className="space-y-1 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-extrabold text-text">{MEAL_LABELS[m.meal]} · {starts[m.meal]}</h2>
              <MealMarkStamp mark={m.mark} />
            </div>
            <p className="text-sm text-text-muted">On the menu: {menus[m.meal] || "not added"}</p>
            {m.ticketNo && (
              <Link href={`${ticketBase}${m.ticketNo}`} className="text-sm font-bold text-accent-text hover:underline">Ticket {m.ticketNo}</Link>
            )}
          </div>
          {m.stages.filter((s) => s.items.length).map((s) => {
            const left = s.items.filter((i) => i.state === "open").length;
            return (
              <div key={s.id} className="border-t border-border">
                <div className="flex items-baseline justify-between gap-2 bg-surface-accent px-4 py-2">
                  <h3 className="text-sm font-extrabold text-text">{s.name}</h3>
                  <p className="text-xs font-semibold text-text-muted">
                    {clockOf(s.start)} – {clockOf(s.end)}{left > 0 && ` · ${left} left`}
                  </p>
                </div>
                <ul className="divide-y divide-border">
                  {s.items.map((item) => {
                    const key = `${m.meal}:${item.id}`;
                    return (
                      <CheckRow key={item.id} item={item}>
                        {item.state === "open" &&
                          (open === key ? (
                            <CheckForm meal={m.meal} itemId={item.id} onClose={() => setOpen(null)} />
                          ) : (
                            <Button type="button" size="sm" onClick={() => setOpen(key)}>Check now</Button>
                          ))}
                      </CheckRow>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </section>
      ))}
    </div>
  );
}
