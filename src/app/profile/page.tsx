import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import { PageHeader } from "@/components/common/page-header";
import { T } from "@/components/i18n/lang";
import { SettingsSection } from "@/components/profile/settings-section";
import { savedLang, staffLang } from "@/lib/i18n/server";
import { EmailForm } from "@/components/profile/email-form";
import { WhatsappForm } from "@/components/profile/whatsapp-form";
import { InstallApp, PushToggle } from "@/components/push/push-controls";
import { collegeEmailDomain } from "@/config/email";
import { isMessInCharge } from "@/config/mess-checks";
import { ROLE_LABELS } from "@/config/roles";
import { requireProfile } from "@/lib/auth";

export const metadata: Metadata = { title: "Profile" };

export default async function ProfilePage() {
  const profile = await requireProfile();
  const lang = await staffLang(profile);
  const language = profile.role === "staff" || profile.role === "security_officer" ? await savedLang(profile) : null;
  const details: [string, string | null][] = [
    ["Name", profile.full_name],
    ["Role", ROLE_LABELS[profile.role]],
    ["Roll number", profile.roll_no],
    ["Department", profile.department],
    ["Hostel", [profile.hostel, profile.wing, profile.room && `Room ${profile.room}`].filter(Boolean).join(" · ") || null],
  ];

  const worker = profile.role === "staff" || profile.role === "security_officer";
  const inCharge = isMessInCharge(profile.role, profile.department);

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader eyebrow={<T k="Account" />} title={<T k="Profile" />} description={<T k="Your details and where we send ticket updates." />} />

      {worker && (
        <Link href={inCharge ? "/staff" : "/jobs"} className="flex h-14 items-center justify-center gap-2 rounded-lg border border-border bg-surface text-lg font-bold text-text lg:hidden">
          <ArrowLeft className="size-5" /> <T k={inCharge ? "Tickets" : "My Jobs"} />
        </Link>
      )}

      <SettingsSection language={language} />

      <section className="animate-slide-up space-y-3 rounded-3xl border border-border bg-surface p-5 shadow-sm sm:p-6">
        <p className="eyebrow"><T k="Your details" /></p>
        <dl className="grid gap-3 sm:grid-cols-2">
          {details
            .filter(([, value]) => !!value)
            .map(([label, value]) => (
              <div key={label}>
                <dt className="text-xs font-semibold text-text-muted"><T k={label} /></dt>
                <dd className="text-sm font-bold text-text">{label === "Role" || label === "Department" ? <T k={value!} /> : value}</dd>
              </div>
            ))}
        </dl>
      </section>

      <section className="animate-slide-up space-y-3 rounded-3xl border border-border bg-surface p-5 shadow-sm sm:p-6">
        <p className="eyebrow"><T k="College email" /></p>
        <p className="text-sm text-text-muted">
          <T k="Ticket updates are emailed here. It must be a college address (@{d})." v={{ d: collegeEmailDomain() }} />
        </p>
        <EmailForm initialEmail={profile.email ?? ""} domain={collegeEmailDomain()} />
      </section>

      <section className="animate-slide-up space-y-3 rounded-3xl border border-border bg-surface p-5 shadow-sm sm:p-6">
        <p className="eyebrow"><T k="WhatsApp updates" /></p>
        <p className="text-sm text-text-muted">
          <T k="Save your number so staff can reach you on WhatsApp. Automated alerts are coming soon." />
        </p>
        <WhatsappForm initialPhone={profile.phone ?? ""} initialOptIn={profile.whatsapp_optin} />
      </section>

      <section className="animate-slide-up space-y-3 rounded-3xl border border-border bg-surface p-5 shadow-sm sm:p-6">
        <p className="eyebrow"><T k="Phone notifications & app" /></p>
        <p className="text-sm text-text-muted">
          {profile.role === "student"
            ? "Get a notification on this phone when your ticket changes. Works best once the app is installed."
            : <T k="Get a notification on this phone the moment a job is assigned to you. Staff rarely check email, so turn this on." />}
        </p>
        <PushToggle audience={profile.role === "student" ? "student" : "staff"} lang={lang} />
        <InstallApp lang={lang} />
      </section>
    </div>
  );
}
