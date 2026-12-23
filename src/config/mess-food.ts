import { toMinutes, MEALS, type CampusNow, type Meal, type Timings } from "./mess";

/** "Food finished" alerts (CLAUDE.md §27). */

export const ETA_CHOICES = [5, 10, 20] as const; // 20 means "20 or more"
export type Eta = (typeof ETA_CHOICES)[number];
export const etaLabel = (eta: number) => (eta >= 20 ? "20+" : String(eta));

/** The warden is told when an alert is still open after this. Also hard-coded in supabase/mess-food.sql. */
export const WARDEN_AFTER_MIN = 15;
/** How long students see "Food is back". */
export const BACK_SHOWN_MIN = 15;
export const FOOD_HISTORY_DAYS = 7;

/** The meal being served right now, or null. Food can only be reported during a meal. */
export function servingNow(now: CampusNow, timings: Timings): Meal | null {
  return MEALS.find((m) => now.minutes >= toMinutes(timings[m].start) && now.minutes < toMinutes(timings[m].end)) ?? null;
}
