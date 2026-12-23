import { ACTIVE_MESSES, MESS_TZ, MESS_UTC_OFFSET, type Meal, type MessKey } from "./mess";
import type { Priority } from "./routing";
import type { Role } from "./roles";

/** Mess committee checks (CLAUDE.md §26). Stage items and timings live in the database; these are the fixed rules. */

export type CheckedMess = Exclude<MessKey, "all">;
export const CHECKED_MESSES: CheckedMess[] = ACTIVE_MESSES;
export const DEFAULT_CHECK_MESS: CheckedMess = "new_hostel";
export const DEFAULT_CHECK_MEALS: Meal[] = ["lunch", "dinner"];
export const MAX_MEMBERS = 3;
export const PHOTO_KEEP_DAYS = 60;
export const MESS_CHECK_BUCKET = "mess-check-photos";
export const HISTORY_DAYS = 7;

/** Stages a meal doesn't have: breakfast cutting would open at 4:30 in the morning. */
const SKIPPED_STAGES: Partial<Record<Meal, string[]>> = { breakfast: ["cutting"] };
export const stageApplies = (meal: Meal, stageId: string): boolean => !SKIPPED_STAGES[meal]?.includes(stageId);

/** Who did a meal's checks. Students see this, never a name. */
export type CheckedBy = "warden" | "committee" | "both";
export const CHECKED_BY_LABEL: Record<CheckedBy, string> = {
  warden: "Checked by warden",
  committee: "Checked by committee",
  both: "Checked by committee and warden",
};

export interface CheckSettings {
  mess: CheckedMess;
  meals: Meal[];
  /** Nothing before this counts as missed. Null until the first member is added. */
  startedAt: string | null;
  /** A meal added later counts from when it was added, so earlier meals keep their history. */
  mealStartedAt: Partial<Record<Meal, string>>;
}
export interface CheckStage {
  id: string;
  name: string;
  opens_min_before: number;
  closes_min_before: number;
  sort: number;
}
export interface CheckItem {
  id: string;
  stage_id: string;
  label: string;
  priority: Priority;
  sort: number;
  added_at: string;
  retired_at: string | null;
}
export interface CheckRecord {
  meal_id: string;
  item_id: string;
  passed: boolean;
  note: string | null;
  photo_path: string | null;
  photo_deleted_at: string | null;
  checked_by: string | null;
  checker_name: string;
  checked_at: string;
  checker_role?: "committee" | "warden";
}

/** "open" = can be checked now; "off" = before checks began, so never counted. */
export type ItemState = "done" | "upcoming" | "open" | "missed" | "off";

export interface BoardItem {
  id: string;
  label: string;
  state: ItemState;
  record: (Omit<CheckRecord, "photo_path" | "checked_by" | "meal_id" | "item_id"> & { photoUrl: string | null; mine: boolean }) | null;
}
export interface BoardStage {
  /** When the window is due to open; `start` is earlier if the in-charge opened it early. */
  scheduledStart: string;
  opened: { by: string; at: string } | null;
  id: string;
  name: string;
  start: string;
  end: string;
  items: BoardItem[];
}
export type MealMark = { kind: "checked"; at: string; by: CheckedBy } | { kind: "problem"; by: CheckedBy } | null;
export interface BoardMeal {
  meal: Meal;
  date: string;
  mark: MealMark;
  ticketNo: string | null;
  stages: BoardStage[];
}

/** Mess In-charge staff (the in-charge), the warden and the Dean read the history. */
export function canViewCheckHistory(role: Role, department: string | null | undefined): boolean {
  return role === "warden" || role === "dean" || (role === "staff" && department === "Mess In-charge");
}

/** Opening early only moves the start; the closing time never changes. */
export const effectiveStart = (scheduled: Date, openedAt: string | null | undefined): Date =>
  openedAt && Date.parse(openedAt) < scheduled.getTime() ? new Date(openedAt) : scheduled;

/** The in-charge alone: the dashboard and "Ready for check". */
export function isMessInCharge(role: Role, department: string | null | undefined): boolean {
  return role === "staff" && department === "Mess In-charge";
}

/** A campus date + "HH:MM" as a real moment. */
export const campusTime = (date: string, hhmm: string): Date => new Date(`${date}T${hhmm}:00${MESS_UTC_OFFSET}`);

export function stageWindow(date: string, mealStart: string, stage: CheckStage): { start: Date; end: Date } {
  const at = campusTime(date, mealStart).getTime();
  return { start: new Date(at - stage.opens_min_before * 60_000), end: new Date(at - stage.closes_min_before * 60_000) };
}

/** "9:30 AM" in campus time. */
export const clockOf = (iso: string): string =>
  new Date(iso).toLocaleTimeString("en-US", { timeZone: MESS_TZ, hour: "numeric", minute: "2-digit" });

/** "Wed, 23 Dec" for "2026-12-23". */
export const dayLabel = (date: string, lang: "en" | "hi" = "en"): string =>
  new Date(`${date}T12:00:00Z`).toLocaleDateString(lang === "hi" ? "hi-IN" : "en-GB", { timeZone: "UTC", weekday: "short", day: "numeric", month: lang === "hi" ? "long" : "short" });

export function shiftDate(date: string, days: number): string {
  return new Date(Date.parse(`${date}T12:00:00Z`) + days * 86_400_000).toISOString().slice(0, 10);
}
