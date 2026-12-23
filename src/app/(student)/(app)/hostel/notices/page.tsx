import type { Metadata } from "next";
import { PageHeader } from "@/components/common/page-header";
import { NoticesView } from "@/components/notices/notices-view";
import { UrgentNotices } from "@/components/notices/urgent-notices";
import { requireProfile } from "@/lib/auth";

export const metadata: Metadata = { title: "Notices — Hostel & Campus" };

export default async function HostelNoticesPage({ searchParams }: { searchParams: Promise<{ n?: string }> }) {
  const profile = await requireProfile(["student"]);
  const { n } = await searchParams;

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        eyebrow="Hostel & Campus"
        title="Notices"
        description="Announcements, urgent alerts, known issues and events for your hostel and the campus."
      />
      <UrgentNotices profile={profile} page="hostel" />
      <NoticesView profile={profile} page="hostel" highlightId={n} />
    </div>
  );
}
