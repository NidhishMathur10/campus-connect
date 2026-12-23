"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, UtensilsCrossed } from "lucide-react";
import { campusNow, formatClock, MEAL_LABELS, mealStatus } from "@/config/mess";
import type { MenuData } from "@/lib/mess/types";

/** Compact home card: the meal being served (or next), its dishes, and a link to the full week. */
export function TodayMenuCard({ menu, messLabel, nowIso }: { menu: MenuData; messLabel: string; nowIso: string }) {
  const [now, setNow] = useState(() => campusNow(new Date(nowIso)));
  useEffect(() => {
    setNow(campusNow());
    const id = setInterval(() => setNow(campusNow()), 60_000);
    return () => clearInterval(id);
  }, []);

  const status = mealStatus(now, menu.timings);
  // After dinner the card shows tomorrow's breakfast.
  const meal = status.meal ?? "breakfast";
  const day = status.meal ? now.day : (now.day + 1) % 7;
  const dishes = (menu.grid[day]?.[meal] ?? []).map((i) => i.name).join(", ");
  const time = menu.timings[meal];

  const headline = !status.meal
    ? `${MEAL_LABELS.breakfast} tomorrow · ${formatClock(time.start)}`
    : status.state === "now"
      ? `${MEAL_LABELS[meal]} now · till ${formatClock(time.end)}`
      : `${MEAL_LABELS[meal]} next · from ${formatClock(time.start)}`;

  return (
    <Link
      href="/hostel/mess"
      aria-label={`${headline}. Full mess menu`}
      className="flex items-center gap-3 rounded-3xl border border-border bg-surface p-4 shadow-sm transition-colors hover:border-accent-blue"
    >
      <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-surface-accent text-accent-text"><UtensilsCrossed className="size-5" /></span>
      <span className="min-w-0 flex-1">
        <span className={status.state === "now" ? "block font-extrabold text-success-fg" : "block font-extrabold text-text"}>{headline}</span>
        <span className="line-clamp-2 text-sm text-text">{dishes || "No menu has been added for this meal yet."}</span>
        <span className="block text-xs font-semibold text-text-muted">{messLabel} · Full menu</span>
      </span>
      <ArrowRight className="size-5 shrink-0 text-text-muted" />
    </Link>
  );
}
