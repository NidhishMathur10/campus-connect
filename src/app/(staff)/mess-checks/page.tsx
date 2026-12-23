import { T } from "@/components/i18n/lang";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ClipboardCheck, History, Settings, UtensilsCrossed } from "lucide-react";
import { ModuleTabs } from "@/components/common/module-tabs";
import { PageHeader } from "@/components/common/page-header";
import { MessTabs } from "@/components/mess-checks/mess-tabs";
import { HistoryView } from "@/components/mess-checks/history-view";
import { MemberBoard } from "@/components/mess-checks/member-board";
import { FoodHistory } from "@/components/mess-food/food-history";
import { SettingsPanel, type Member } from "@/components/mess-checks/settings-panel";
import { campusNow, formatClock, MESS_LABELS } from "@/config/mess";
import { loadFoodHistory, sweepFoodAlerts } from "@/lib/mess-food/core";
import { canViewCheckHistory, HISTORY_DAYS, isMessInCharge, shiftDate } from "@/config/mess-checks";
import { ROLE_HOME } from "@/config/roles";
import { requireProfile } from "@/lib/auth";
import { loadMenu } from "@/lib/mess/core";
import { loadCheckDays, loadCheckSetup, purgeOldPhotos } from "@/lib/mess-checks/core";
import { createAdminClient } from "@/lib/supabase/admin";

export const metadata: Metadata = { title: "Mess checks" };

/** History for the warden, mess in-charge and Dean (read-only); settings for the warden. */
export default async function MessChecksPage({ searchParams }: { searchParams: Promise<{ tab?: string; end?: string }> }) {
  const profile = await requireProfile(["staff", "warden", "dean"]);
  if (!canViewCheckHistory(profile.role, profile.department)) redirect(`${ROLE_HOME[profile.role]}?denied=1`);
  const warden = profile.role === "warden";
  const params = await searchParams;
  const tab = warden && (params.tab === "settings" || params.tab === "now" || params.tab === "food") ? params.tab : "history";

  const setup = await loadCheckSetup();
  const header = (
    <PageHeader
      eyebrow={<T k={setup ? MESS_LABELS[setup.settings.mess] : "Mess"} />}
      title={<T k="Mess checks" />}
      description={warden ? "What the student committee checked, what was missed, and the checklist settings." : <T k="What the student committee checked and what was missed." />}
    />
  );
  if (!setup) {
    return (
      <div className="mx-auto max-w-5xl">
        {header}
        <p className="rounded-lg border border-border bg-surface p-4 text-sm font-semibold text-text">Mess checks are not set up in the database yet. Run supabase/schema.sql, then reload.</p>
      </div>
    );
  }

  const today = campusNow().date;
  const end = /^\d{4}-\d{2}-\d{2}$/.test(params.end ?? "") && params.end! < today ? params.end! : today;

  let body: React.ReactNode;
  if (tab === "food") {
    await sweepFoodAlerts();
    body = <FoodHistory rows={await loadFoodHistory()} lang="en" />;
  } else if (tab === "now") {
    // Backup: the warden can check any item whose window is open.
    const [days, menu] = await Promise.all([loadCheckDays([today], { viewerId: profile.id, photos: "all" }), loadMenu(setup.settings.mess)]);
    const day = days?.[0];
    const { day: weekday } = campusNow();
    const menus = Object.fromEntries(setup.settings.meals.map((m) => [m, menu.grid[weekday][m].map((i) => i.name).join(", ")]));
    const starts = Object.fromEntries(setup.settings.meals.map((m) => [m, formatClock(menu.timings[m].start)]));
    body = !day || day.closed ? (
      <p className="rounded-lg border border-border bg-surface p-4 text-sm font-semibold text-text">The mess is marked closed today.</p>
    ) : (
      <div className="mx-auto max-w-2xl">
        <p className="mb-3 text-sm text-text-muted">The committee checks when they can. If they can&apos;t, check any open item here. Students see &quot;Checked by warden&quot;, without your name.</p>
        <MemberBoard meals={day.meals} menus={menus} starts={starts} ticketBase="/staff?t=" />
      </div>
    );
  } else if (tab === "settings") {
    const db = createAdminClient();
    const [menu, members, closures] = await Promise.all([
      loadMenu(setup.settings.mess),
      db.from("mess_committee_members").select("user_id, profile:profiles!mess_committee_members_user_id_fkey(full_name, roll_no, room)").eq("mess", setup.settings.mess).order("created_at"),
      db.from("mess_closures").select("closed_date, reason").eq("mess", setup.settings.mess).gte("closed_date", today).order("closed_date"),
    ]);
    const list = ((members.data ?? []) as unknown as { user_id: string; profile: Omit<Member, "user_id"> }[]).map((m) => ({ user_id: m.user_id, ...m.profile }));
    body = <SettingsPanel {...setup} members={list} closures={closures.data ?? []} timings={menu.timings} today={today} />;
  } else {
    if (profile.role !== "dean") await purgeOldPhotos();
    const dates = Array.from({ length: HISTORY_DAYS }, (_, i) => shiftDate(end, -i));
    // The Dean sees results and notes, not the photos.
    const days = await loadCheckDays(dates, { viewerId: profile.id, photos: profile.role === "dean" ? "none" : "all" });
    body = <HistoryView days={days ?? []} end={end} today={today} />;
  }

  return (
    <div className="mx-auto max-w-5xl">
      {header}
      {isMessInCharge(profile.role, profile.department) && <MessTabs active="checks" />}
      {warden && (
        <ModuleTabs
          active={tab}
          tabs={[
            { value: "now", label: "Check now", icon: ClipboardCheck, href: "/mess-checks?tab=now" },
            { value: "history", label: <T k="History" />, icon: History, href: "/mess-checks" },
            { value: "food", label: "Food", icon: UtensilsCrossed, href: "/mess-checks?tab=food" },
            { value: "settings", label: "Settings", icon: Settings, href: "/mess-checks?tab=settings" },
          ]}
        />
      )}
      {body}
    </div>
  );
}
