import { LangProvider } from "@/components/i18n/lang";
import { StaffShell } from "@/components/shell/staff-shell";
import { staffLang } from "@/lib/i18n/server";
import { requireProfile } from "@/lib/auth";
import { ROLE_LABELS, type Role } from "@/config/roles";

const NON_STUDENT_ROLES: Exclude<Role, "student">[] = [
  "staff",
  "security_officer",
  "arc",
  "sports_incharge",
  "warden",
  "dean",
];

export default async function StaffLayout({ children }: { children: React.ReactNode }) {
  const profile = await requireProfile(NON_STUDENT_ROLES);
  const role = profile.role as Exclude<Role, "student">;

  return (
    <LangProvider lang={await staffLang(profile)}>
    <StaffShell
      role={role}
      userId={profile.id}
      user={{
        fullName: profile.full_name,
        roleLabel: ROLE_LABELS[role],
        subtitle: profile.department ?? ROLE_LABELS[role],
      }}
    >
      {children}
    </StaffShell>
    </LangProvider>
  );
}
