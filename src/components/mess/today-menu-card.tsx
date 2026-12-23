"use client";

import { useEffect, useState } from "react";
import { UtensilsCrossed } from "lucide-react";
import { HomeCard } from "@/components/home/home-card";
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
    <HomeCard title="Today's meals" icon={UtensilsCrossed} tone="warning" href="/hostel/mess">
      <div className="p-4">
        <p className={status.state === "now" ? "font-extrabold text-success-fg" : "font-extrabold text-text"}>{headline}</p>
        <p className="line-clamp-2 text-sm text-text">{dishes || "No menu has been added for this meal yet."}</p>
        <p className="text-xs font-semibold text-text-muted">{messLabel}</p>
      </div>
    </HomeCard>
  );
}
