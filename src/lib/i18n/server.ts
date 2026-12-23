import "server-only";
import { cookies } from "next/headers";
import { LANG_COOKIE } from "@/components/jobs/i18n";
import type { Profile } from "@/lib/types";
import type { Lang } from "./staff";

/** The person's saved choice, else what this device last used. */
export async function savedLang(profile: Profile): Promise<Lang> {
  return profile.language ?? ((await cookies()).get(LANG_COOKIE)?.value === "hi" ? "hi" : "en");
}

/** Only department staff get the translated portal; every other role stays in English there. */
export async function staffLang(profile: Profile): Promise<Lang> {
  return profile.role === "staff" ? savedLang(profile) : "en";
}
