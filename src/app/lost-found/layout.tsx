import { StaffShell } from "@/components/shell/staff-shell";
import { StudentFrame } from "@/components/shell/student-frame";
import { LF_ALL_ROLES } from "@/config/lost-found";
import { ROLE_LABELS, type Role } from "@/config/roles";
import { requireProfile } from "@/lib/auth";

/** Lost & Found is open to students (student shell) and security / warden (staff shell). */
export default async function LostFoundLayout({ children }: { children: React.ReactNode }) {
  const profile = await requireProfile(LF_ALL_ROLES);
  if (profile.role === "student") return <StudentFrame profile={profile}>{children}</StudentFrame>;
  const role = profile.role as Exclude<Role, "student">;
  return (
    <StaffShell
      role={role}
      userId={profile.id}
      user={{ fullName: profile.full_name, roleLabel: ROLE_LABELS[role], subtitle: profile.department ?? ROLE_LABELS[role] }}
    >
      {children}
    </StaffShell>
  );
}
