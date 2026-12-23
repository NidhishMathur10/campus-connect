"use client";

import { useEffect, useState } from "react";
import { UtensilsCrossed } from "lucide-react";
import { HomeCard } from "@/components/home/home-card";
import { MealMarkStamp } from "@/components/mess-checks/meal-mark";
import { campusNow, formatClock, MEAL_LABELS, mealStatus, type Meal } from "@/config/mess";
import type { MealMark } from "@/config/mess-checks";
import type { MenuData } from "@/lib/mess/types";

/** Compact home card: the meal being served (or next), its dishes, and a link to the full week. */
export function TodayMenuCard({
  menu,
  messLabel,
  nowIso,
  checks,
}: {
  menu: MenuData;
  messLabel: string;
  nowIso: string;
  /** Today's mess-check stamps, only for students of the checked mess. */
  checks?: { date: string; marks: Partial<Record<Meal, MealMark>> };
}) {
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
    <HomeCard title="Today's meals" icon={UtensilsCrossed} tone="warning" href="/hostel/mess">
      <div className="flex items-center gap-3 p-4">
        <div className="min-w-0 flex-1">
        <p className={status.state === "now" ? "font-extrabold text-success-fg" : "font-extrabold text-text"}>{headline}</p>
        <p className="line-clamp-2 text-sm text-text">{dishes || "No menu has been added for this meal yet."}</p>
        <p className="text-xs font-semibold text-text-muted">{messLabel}</p>
        </div>
        {/* Never yesterday's stamp, and never on tomorrow's breakfast. */}
        {status.meal && checks?.date === now.date && <MealMarkStamp mark={checks.marks[meal]} />}
      </div>
    </HomeCard>
  );
}
