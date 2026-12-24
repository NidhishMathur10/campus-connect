import type { Metadata } from "next";
import { StaffBoard } from "@/components/staff/board";
import { JobsProvider } from "@/components/jobs/jobs-provider";
import { MessTabs } from "@/components/mess-checks/mess-tabs";
import { isMessInCharge } from "@/config/mess-checks";
import { staffLang } from "@/lib/i18n/server";
import { NeedsAttention } from "@/components/staff/needs-attention";
import { T } from "@/components/i18n/lang";
import { PageHeader } from "@/components/common/page-header";
import { OnLeaveToggle, RunSlaCheckButton } from "@/components/staff/sla-controls";
import { requireProfile } from "@/lib/auth";
import { ModerationFlags } from "@/components/staff/moderation-flags";
import { normaliseTicketNo } from "@/lib/format";
import { listModerationFlags } from "@/lib/moderation";
import { runSlaWatcher } from "@/lib/sla-watcher";
import { getBoardData, getStaffTicketDetail } from "@/lib/tickets/staff-queries";

export const metadata: Metadata = { title: "Ticket Board" };

const serverNow = () => Date.now();

export default async function StaffBoardPage({ searchParams }: { searchParams: Promise<{ t?: string }> }) {
  const profile = await requireProfile(["staff", "security_officer", "arc", "warden", "dean"]);
  const { t } = await searchParams;
  const selected = t ? normaliseTicketNo(t) : null;
  const viewer = { id: profile.id, role: profile.role, department: profile.department };

  // Reminders / re-assignments for overdue tickets (throttled to once a minute).
  await runSlaWatcher();

  const [data, detail, flags] = await Promise.all([
    getBoardData(viewer),
    selected ? getStaffTicketDetail(selected, viewer) : Promise.resolve(null),
    profile.role === "warden" ? listModerationFlags() : Promise.resolve([]),
  ]);

  const scope =
    profile.role === "warden"
      ? "All hostel tickets"
      : profile.role === "dean"
        ? "All tickets · read-only"
        : (profile.department ?? "Your department");

  const canToggleLeave = profile.role === "staff";
  const actions =
    canToggleLeave || profile.role === "warden" || profile.role === "dean" ? (
      <>
        {canToggleLeave && <OnLeaveToggle staffId={profile.id} onLeave={profile.on_leave} />}
        {(profile.role === "warden" || profile.role === "dean") && <RunSlaCheckButton />}
      </>
    ) : undefined;

  const inCharge = isMessInCharge(profile.role, profile.department);
  const board = <StaffBoard data={data} viewer={viewer} selectedTicketNo={selected} detail={detail} />;

  return (
    <>
      <PageHeader
        eyebrow={<T k={scope} />}
        title={<T k={inCharge ? "Tickets" : "Ticket Board"} />}
        description={profile.role === "warden" ? undefined : <T k="Assign tickets, update status and review possible duplicates." />}
        actions={actions}
      />
      {inCharge && <MessTabs active="tickets" />}
      {profile.role === "warden" && <NeedsAttention tickets={data.tickets} />}
      <ModerationFlags flags={flags} />
      {/* The provider gives the mess in-charge the Start / Done / Need help buttons, with Undo. */}
      {inCharge ? <JobsProvider lang={await staffLang(profile)} initialNow={serverNow()}>{board}</JobsProvider> : board}
    </>
  );
}
