import type { Metadata } from "next";
import { MessMenuView } from "@/components/mess/mess-menu-view";
import { PageHeader } from "@/components/common/page-header";
import { UrgentNotices } from "@/components/notices/urgent-notices";
import { campusNow, MESS_LABELS, messForStudent } from "@/config/mess";
import { requireProfile } from "@/lib/auth";
import { loadMenu, myRatingsFor } from "@/lib/mess/core";

export const metadata: Metadata = { title: "Mess menu" };

export default async function MessMenuPage() {
  const profile = await requireProfile(["student"]);
  const mess = messForStudent(profile.hostel, profile.wing);
  const now = new Date();
  const [menu, mine] = await Promise.all([
    loadMenu(mess ?? "all"),
    myRatingsFor(profile.id, campusNow(now).date),
  ]);

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader eyebrow="Hostel & Campus" title="Mess menu" description="This week's menu, serving times, and a way to rate each meal or report a problem with it." />
      <UrgentNotices profile={profile} page="hostel" />
      <MessMenuView menu={menu} messLabel={mess ? MESS_LABELS[mess] : "Hostel mess"} nowIso={now.toISOString()} myRatings={mine} canRate />
    </div>
  );
}
