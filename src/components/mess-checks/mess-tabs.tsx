import Link from "next/link";
import { BarChart3, ClipboardCheck, House, Pencil, Wrench } from "lucide-react";
import { T } from "@/components/i18n/lang";
import { cn } from "@/lib/utils";

const TABS = [
  { id: "overview", label: "Overview", href: "/mess-desk", icon: House },
  { id: "jobs", label: "Jobs", href: "/jobs?view=jobs", icon: Wrench },
  { id: "menu", label: "Menu", href: "/mess-menu", icon: Pencil },
  { id: "checks", label: "Checks", href: "/mess-checks", icon: ClipboardCheck },
  { id: "ratings", label: "Ratings", href: "/mess-menu?tab=ratings", icon: BarChart3 },
] as const;

/** The Mess In-charge's five tabs: icon over label, so they fit a phone and are easy to tap. */
export function MessTabs({ active }: { active: (typeof TABS)[number]["id"] }) {
  return (
    <nav aria-label="Mess" className="mb-5 grid grid-cols-5 gap-1 rounded-lg border border-border bg-surface p-1">
      {TABS.map(({ id, label, href, icon: Icon }) => (
        <Link
          key={id}
          href={href}
          aria-current={active === id ? "page" : undefined}
          className={cn(
            "flex h-14 flex-col items-center justify-center gap-1 rounded-md text-xs font-bold sm:flex-row sm:gap-2 sm:text-sm",
            active === id ? "bg-primary text-primary-fg" : "text-text-muted hover:bg-surface-2",
          )}
        >
          <Icon className="size-5 sm:size-4" />
          <T k={label} />
        </Link>
      ))}
    </nav>
  );
}
