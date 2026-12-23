"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { LANG_COOKIE } from "@/components/jobs/i18n";
import { getCurrentProfile } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";

/** Remembers each person's language on their profile, so it follows them to any phone. */
export async function saveLanguage(lang: "en" | "hi"): Promise<void> {
  const { profile } = await getCurrentProfile();
  if (!profile || (lang !== "en" && lang !== "hi")) return;
  (await cookies()).set(LANG_COOKIE, lang, { path: "/", maxAge: 31536000, sameSite: "lax" });
  const { error } = await createAdminClient().from("profiles").update({ language: lang }).eq("id", profile.id);
  if (error) console.error("[language]", error.message);
  revalidatePath("/", "layout");
}
