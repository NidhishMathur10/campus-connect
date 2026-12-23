import type { Metadata } from "next";
import Link from "next/link";
import { ClipboardCheck } from "lucide-react";
import { MessMenuView } from "@/components/mess/mess-menu-view";
import { PageHeader } from "@/components/common/page-header";
import { Button } from "@/components/ui/button";
import { UrgentNotices } from "@/components/notices/urgent-notices";
import { campusNow, MESS_LABELS, messForStudent } from "@/config/mess";
import { requireProfile } from "@/lib/auth";
import { loadMenu, myRatingsFor } from "@/lib/mess/core";
import { isCommitteeMember, todaysMarks } from "@/lib/mess-checks/core";
import { StudentFoodCard } from "@/components/mess-food/student-food";
import { studentFood } from "@/lib/mess-food/core";

export const metadata: Metadata = { title: "Mess menu" };

export default async function MessMenuPage() {
  const profile = await requireProfile(["student"]);
  const mess = messForStudent(profile.hostel, profile.wing);
  const now = new Date();
  const [menu, mine, checks, member, food] = await Promise.all([
    loadMenu(mess ?? "all"),
    myRatingsFor(profile.id, campusNow(now).date),
    todaysMarks(mess),
    mess ? isCommitteeMember(profile.id, mess) : false,
    mess ? studentFood(profile.id, mess).catch(() => null) : null,
  ]);

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader eyebrow="Hostel & Campus" title="Mess menu" description="This week's menu, serving times, and a way to rate each meal or report a problem with it." />
      <UrgentNotices profile={profile} page="hostel" />
      {food && <div className="mb-4"><StudentFoodCard initial={food} /></div>}
      {member && (
        <Button asChild className="mb-4 w-full sm:w-fit">
          <Link href="/hostel/mess/checks"><ClipboardCheck /> Do mess checks</Link>
        </Button>
      )}
      <MessMenuView menu={menu} messLabel={mess ? MESS_LABELS[mess] : "Hostel mess"} nowIso={now.toISOString()} myRatings={mine} canRate checks={checks} />
    </div>
  );
}
