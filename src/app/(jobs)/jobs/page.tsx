import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { JobsList } from "@/components/jobs/jobs-list";
import { MessTabs } from "@/components/mess-checks/mess-tabs";
import { isMessInCharge } from "@/config/mess-checks";
import { requireProfile } from "@/lib/auth";
import { ROLE_LABELS } from "@/config/roles";
import { getMyJobs } from "@/lib/jobs/queries";
import { runSlaWatcher } from "@/lib/sla-watcher";

export const metadata: Metadata = { title: "My Jobs" };

export default async function MyJobsPage({ searchParams }: { searchParams: Promise<{ view?: string }> }) {
  const profile = await requireProfile(["staff", "security_officer"]);
  const inCharge = isMessInCharge(profile.role, profile.department);
  // The mess in-charge lands on the dashboard; its Jobs tab comes back here.
  if (inCharge && (await searchParams).view !== "jobs") redirect("/mess-desk");
  // Reminders / re-assignments for overdue tickets (throttled to once a minute, same as the board).
  await runSlaWatcher();
  const data = await getMyJobs(profile.id);

  return (
    <JobsList
      tabs={inCharge ? <MessTabs active="jobs" /> : null}
      data={data}
      userId={profile.id}
      user={{ fullName: profile.full_name, roleLabel: ROLE_LABELS[profile.role], subtitle: profile.department ?? ROLE_LABELS[profile.role] }}
    />
  );
}
