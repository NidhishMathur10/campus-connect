import { StudentFrame } from "@/components/shell/student-frame";
import { getCurrentProfile } from "@/lib/auth";

/** Signed-in students get the app shell; signed-out visitors see the bare landing page at "/". */
export default async function StudentLayout({ children }: { children: React.ReactNode }) {
  const { userId, profile } = await getCurrentProfile();
  if (!userId) return children;
  if (!profile || profile.role !== "student") return children; // the page redirects
  return <StudentFrame profile={profile}>{children}</StudentFrame>;
}
