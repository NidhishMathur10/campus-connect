import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, type LucideIcon } from "lucide-react";
import { IconTile, type TileTone } from "@/components/common/icon-tile";

/** A home screen card: tinted icon, clear heading, "View all" link, then the content. */
export function HomeCard({
  title,
  icon,
  tone,
  href,
  linkLabel = "View all",
  children,
}: {
  title: string;
  icon: LucideIcon;
  tone: TileTone;
  href: string;
  linkLabel?: string;
  children?: ReactNode;
}) {
  return (
    <section className="overflow-hidden rounded-lg border border-border bg-surface">
      <div className="flex items-center gap-3 p-4">
        <IconTile icon={icon} tone={tone} />
        <h2 className="min-w-0 flex-1 text-base font-extrabold tracking-tight text-text">{title}</h2>
        <Link href={href} aria-label={`${linkLabel}: ${title}`} className="flex shrink-0 items-center gap-1 py-1 text-sm font-bold text-accent-text hover:underline">
          {linkLabel} <ArrowRight className="size-4" />
        </Link>
      </div>
      {children && <div className="border-t border-border">{children}</div>}
    </section>
  );
}
