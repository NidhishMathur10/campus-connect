import Link from "next/link";
import { Dumbbell, Plus } from "lucide-react";
import { OpenComplaints } from "@/components/home/open-complaints";
import { LandingPage } from "@/components/landing/landing-page";
import { TodayMenuCard } from "@/components/mess/today-menu-card";
import { UrgentNotices } from "@/components/notices/urgent-notices";
import { Button } from "@/components/ui/button";
import { MESS_LABELS, messForStudent } from "@/config/mess";
import { getCurrentProfile, requireProfile } from "@/lib/auth";
import { loadMenu } from "@/lib/mess/core";
import { listMyTickets } from "@/lib/tickets/queries";

export default async function StudentHome() {
  // Signed-out visitors get the public landing page; everyone else goes to their role home.
  const { userId } = await getCurrentProfile();
  if (!userId) return <LandingPage />;
  const profile = await requireProfile(["student"]);
  const firstName = profile.full_name.split(" ")[0];
  const mess = messForStudent(profile.hostel, profile.wing);
  const [tickets, menu] = await Promise.all([
    listMyTickets(profile.id, "active"),
    loadMenu(mess ?? "all").catch(() => null),
  ]);

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <h1 className="text-3xl font-extrabold tracking-tight text-text">Hi {firstName}</h1>

      <Button asChild className="h-14 w-full rounded-lg text-base font-extrabold hover:shadow-none">
        <Link href="/report"><Plus className="size-6" /> Report a problem</Link>
      </Button>

      {/* Red banner, only while an urgent alert is unacknowledged */}
      <UrgentNotices profile={profile} allHref="/hostel/notices" />

      <OpenComplaints tickets={tickets} />

      {menu && <TodayMenuCard menu={menu} messLabel={mess ? MESS_LABELS[mess] : "Hostel mess"} nowIso={new Date().toISOString()} />}

      <Link href="/hostel/sports" className="flex items-center gap-2 rounded-lg border border-border bg-surface p-4 text-sm font-bold text-text transition-colors hover:border-accent-blue">
        <Dumbbell className="size-5 shrink-0 text-highlight" /> Sports equipment
      </Link>
    </div>
  );
}
