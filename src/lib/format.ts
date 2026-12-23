/** Small display helpers shared by server and client components. */

export function timeAgo(iso: string, now: number = Date.now(), lang: "en" | "hi" = "en"): string {
  const s = Math.max(0, Math.round((now - new Date(iso).getTime()) / 1000));
  const hi = lang === "hi";
  if (s < 60) return hi ? "अभी" : "just now";
  const m = Math.round(s / 60);
  if (m < 60) return hi ? `${m} मिनट पहले` : `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return hi ? `${h} घंटे पहले` : `${h}h ago`;
  const d = Math.round(h / 24);
  if (d < 30) return hi ? `${d} दिन पहले` : `${d}d ago`;
  return new Date(iso).toLocaleDateString(hi ? "hi-IN" : "en-IN", { day: "numeric", month: "short" });
}

export function formatDateTime(iso: string, lang: "en" | "hi" = "en"): string {
  return new Date(iso).toLocaleString(lang === "hi" ? "hi-IN" : "en-IN", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "Asia/Kolkata",
  });
}

export function formatLocation(
  t: { building?: string | null; floor?: string | null; room_no?: string | null; spot?: string | null; machine_id?: string | null },
): string {
  const floor = t.floor ? (t.floor === "Basement" || t.floor === "Ground" ? t.floor : `${t.floor} floor`) : null;
  const room = t.room_no ? `Room ${t.room_no}` : null;
  return [t.building, floor, room, t.spot, t.machine_id].filter(Boolean).join(" · ") || "Location not given";
}

/** Just the place inside the building: "Room 204" or the common area ("Corridor", "Laundry machine · NH-G-W2"). */
export function formatPlace(t: { room_no?: string | null; spot?: string | null; machine_id?: string | null }): string | null {
  if (t.room_no) return `Room ${t.room_no}`;
  return [t.spot, t.machine_id].filter(Boolean).join(" · ") || null;
}

export const LANGUAGE_NAMES: Record<string, string> = { en: "English", hi: "Hindi" };

export function languageName(code: string | null | undefined): string {
  if (!code) return "English";
  return LANGUAGE_NAMES[code] ?? code.toUpperCase();
}

/** "cc 1004", "1004", "CC-1004" → "CC-1004"; null if it doesn't look like a ticket number. */
export function normaliseTicketNo(raw: string): string | null {
  let value = raw;
  try {
    value = decodeURIComponent(raw);
  } catch {
    // keep raw
  }
  const m = value.trim().toUpperCase().match(/^(?:CC)?[-\s]?(\d{1,7})$/);
  return m ? `CC-${m[1]}` : null;
}
