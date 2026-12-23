import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, ShieldCheck, Wrench } from "lucide-react";
import { PageHeader } from "@/components/common/page-header";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Report a problem" };

const CHOICES = [
  {
    href: "/hostel",
    title: "Hostel problem",
    text: "Room, water, electricity, Wi-Fi, laundry, mess food, gym or courts",
    icon: Wrench,
    iconClass: "bg-primary text-primary-fg",
    cardClass: "border-border hover:border-accent-blue",
  },
  {
    href: "/safety",
    title: "Safety (confidential)",
    text: "Ragging, harassment, threats, theft or a suspicious person. Emergency numbers are here.",
    icon: ShieldCheck,
    iconClass: "bg-danger-solid text-danger-solid-fg",
    cardClass: "border-danger-fg/30 hover:border-danger-fg",
  },
];

/** The one way into reporting: pick hostel or safety. */
export default function ReportPage() {
  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title="What do you want to report?" />
      <ul className="space-y-4">
        {CHOICES.map(({ href, title, text, icon: Icon, iconClass, cardClass }) => (
          <li key={href}>
            <Link href={href} className={cn("flex min-h-28 items-center gap-4 rounded-3xl border bg-surface p-5 shadow-sm transition-colors", cardClass)}>
              <span className={cn("grid size-14 shrink-0 place-items-center rounded-2xl", iconClass)}>
                <Icon className="size-7" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-lg font-extrabold text-text">{title}</span>
                <span className="block text-sm text-text-muted">{text}</span>
              </span>
              <ChevronRight className="size-5 shrink-0 text-text-muted" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
