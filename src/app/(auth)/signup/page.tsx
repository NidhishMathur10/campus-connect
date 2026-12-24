import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { NO_SIGNUP_MESSAGE } from "@/config/college";

export const metadata: Metadata = { title: "Sign up" };

/** Public sign-up is closed; this page only explains that, for old links. */
export default function SignupPage() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <p className="eyebrow">Sign up is closed</p>
        <h1 className="text-3xl font-extrabold tracking-tight text-text sm:text-4xl">{NO_SIGNUP_MESSAGE}</h1>
        <p className="text-sm text-text-muted">
          Log in with the roll number or staff ID and password you were given.
        </p>
      </div>
      <Button asChild size="lg" className="w-full">
        <Link href="/login">Go to log in</Link>
      </Button>
    </div>
  );
}
