import "server-only";
import { cookies } from "next/headers";
import { after } from "next/server";
import { LANG_COOKIE } from "@/components/jobs/i18n";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Profile } from "@/lib/types";
import type { Lang } from "./staff";

/** The person's saved choice, else what this device last used. */
export async function savedLang(profile: Profile): Promise<Lang> {
  if (profile.language) return profile.language;
  const device = (await cookies()).get(LANG_COOKIE)?.value;
  // A choice made before it was saved on the profile: keep it for them.
  if (device === "hi" || device === "en") {
    after(async () => {
      const { error } = await createAdminClient().from("profiles").update({ language: device }).eq("id", profile.id).is("language", null);
      if (error) console.error("[language]", error.message);
    });
  }
  return device === "hi" ? "hi" : "en";
}

/** Department staff and security officers choose a language; every other role stays in English. */
export async function staffLang(profile: Profile): Promise<Lang> {
  return profile.role === "staff" || profile.role === "security_officer" ? savedLang(profile) : "en";
}
