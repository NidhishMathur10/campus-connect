import Link from "next/link";
import { ClipboardCheck, Dumbbell, Plus } from "lucide-react";
import { HomeCard } from "@/components/home/home-card";
import { HostelAtNight } from "@/components/home/hostel-at-night";
import { OpenComplaints } from "@/components/home/open-complaints";
import { LandingPage } from "@/components/landing/landing-page";
import { StudentFoodCard } from "@/components/mess-food/student-food";
import { TodayMenuCard } from "@/components/mess/today-menu-card";
import { UrgentNotices } from "@/components/notices/urgent-notices";
import { Button } from "@/components/ui/button";
import { MESS_LABELS, messForStudent } from "@/config/mess";
import { getCurrentProfile, requireProfile } from "@/lib/auth";
import { loadMenu } from "@/lib/mess/core";
import { isCommitteeMember, todaysMarks } from "@/lib/mess-checks/core";
import { studentFood } from "@/lib/mess-food/core";
import { listMyTickets } from "@/lib/tickets/queries";

export default async function StudentHome() {
  // Signed-out visitors get the public landing page; everyone else goes to their role home.
  const { userId } = await getCurrentProfile();
  if (!userId) return <LandingPage />;
  const profile = await requireProfile(["student"]);
  const firstName = profile.full_name.split(" ")[0];
  const mess = messForStudent(profile.hostel, profile.wing);
  const [tickets, menu, checks, member, food] = await Promise.all([
    listMyTickets(profile.id, "active"),
    loadMenu(mess ?? "all").catch(() => null),
    todaysMarks(mess),
    mess ? isCommitteeMember(profile.id, mess) : false,
    mess ? studentFood(profile.id, mess).catch(() => null) : null,
  ]);

  return (
    <div className="mx-auto max-w-2xl space-y-4 lg:max-w-5xl">
      <h1 className="text-3xl font-extrabold tracking-tight text-text">Hi {firstName}</h1>

      {/* Red banner, only while an urgent alert is unacknowledged */}
      <UrgentNotices profile={profile} allHref="/hostel/notices" />

      {food && <StudentFoodCard initial={food} />}

      {/* Phone: one column, in this order. Laptop: drawing, meal and sports on the left, complaints on the right. */}
      <div className="grid gap-4 lg:grid-cols-2 lg:grid-rows-[auto_1fr] lg:items-start">
        <div className="min-w-0 space-y-4">
          <HostelAtNight room={profile.room} open={tickets.filter((t) => !t.is_confidential).length} />
          {menu && <TodayMenuCard menu={menu} messLabel={mess ? MESS_LABELS[mess] : "Hostel mess"} nowIso={new Date().toISOString()} checks={checks} />}
          {member && <HomeCard title="Mess checks" icon={ClipboardCheck} tone="violet" href="/hostel/mess/checks" linkLabel="Open" />}
        </div>
        <div className="min-w-0 lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <OpenComplaints tickets={tickets} />
        </div>
        <div className="min-w-0">
          <HomeCard title="Sports equipment" icon={Dumbbell} tone="success" href="/hostel/sports" />
        </div>
      </div>

      <Button asChild className="h-14 w-full rounded-lg text-base font-extrabold hover:shadow-none">
        <Link href="/report"><Plus className="size-6" /> Report a problem</Link>
      </Button>
    </div>
  );
}
