import { JobsProvider } from "@/components/jobs/jobs-provider";
import { requireProfile } from "@/lib/auth";
import { savedLang } from "@/lib/i18n/server";

const serverNow = () => Date.now();

/** Simple, phone-first workspace for department staff ("My Jobs"). The full board stays at /staff. */
export default async function JobsLayout({ children }: { children: React.ReactNode }) {
  const lang = await savedLang(await requireProfile(["staff", "security_officer"]));

  return (
    <JobsProvider initialLang={lang} initialNow={serverNow()}>
      <main className="mx-auto min-h-dvh w-full max-w-2xl px-4 pt-4 pb-16 sm:pt-6">{children}</main>
    </JobsProvider>
  );
}
