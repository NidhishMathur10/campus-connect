import type { ReactNode } from "react";
import { unreadNoticeCount } from "@/lib/notices/queries";
import type { Profile } from "@/lib/types";
import { StudentShell } from "./student-shell";

/** Server wrapper for the student shell, shared by every layout a student can reach. */
export async function StudentFrame({ profile, children }: { profile: Profile; children: ReactNode }) {
  const subtitle = [profile.hostel, profile.wing, profile.room && `Room ${profile.room}`].filter(Boolean).join(" · ");
  return (
    <StudentShell
      userId={profile.id}
      unreadNotices={await unreadNoticeCount(profile)}
      user={{
        fullName: profile.full_name,
        roleLabel: profile.roll_no ? `Roll ${profile.roll_no}` : "Student",
        subtitle: subtitle || null,
      }}
    >
      {children}
    </StudentShell>
  );
}
