"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { loginIdToEmail } from "@/config/college";
import { isRole, ROLE_HOME } from "@/config/roles";

export interface FormState {
  error?: string;
  /** Echo of submitted (non-secret) values so the form can refill after an error. */
  values?: Record<string, string>;
}

function safeNext(next: unknown): string | null {
  return typeof next === "string" && next.startsWith("/") && !next.startsWith("//") ? next : null;
}

export async function signIn(_prev: FormState, formData: FormData): Promise<FormState> {
  const loginId = String(formData.get("loginId") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const values = { loginId };
  if (!loginId || !password) {
    return { error: "Enter your roll number (or staff ID) and password.", values };
  }

  let home: string;
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email: loginIdToEmail(loginId),
      password,
    });
    if (error || !data.user) {
      return { error: "Wrong roll number / staff ID or password.", values };
    }
    const role = data.user.app_metadata?.role;
    home = ROLE_HOME[isRole(role) ? role : "student"];
  } catch (err) {
    console.error("[signIn]", err);
    return { error: "Could not reach the login server. Check your Supabase settings.", values };
  }

  // Go back to the page they wanted (if any); the proxy bounces them home if their role can't see it.
  redirect(safeNext(formData.get("next")) ?? home);
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
