"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { Megaphone } from "lucide-react";
import { APP_NAME, COLLEGE_NAME } from "@/config/college";
import { cn } from "@/lib/utils";
import { isActive, STUDENT_NAV } from "./nav-items";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { NotificationBell } from "./notification-bell";
import { UserMenu, type ShellUser } from "./user-menu";

/** Student layout: flat header on top, bottom tab bar on mobile. */
export function StudentShell({
  user,
  userId,
  unreadNotices,
  children,
}: {
  user: ShellUser;
  userId: string;
  unreadNotices: number;
  children: ReactNode;
}) {
  const pathname = usePathname();

  return (
    // data-student-shell turns off the background grid (see scripts/build-theme-css.mjs).
    <div data-student-shell className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-40 px-3 pt-3 sm:px-6 sm:pt-4">
        <nav className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-2 rounded-lg border border-border bg-surface pr-2 pl-3">
          <Link href="/" aria-label={`${APP_NAME}, ${COLLEGE_NAME} — home`} className="flex min-w-0 items-center gap-2">
            {/* The official college badge, from zenithschool.ai. */}
            <Image src="/brand/zenith-badge.svg" alt="" width={30} height={33} priority unoptimized className="shrink-0" />
            <span className="hidden min-w-0 leading-tight min-[360px]:block">
              <span className="block text-sm font-extrabold tracking-tight text-text sm:text-base">{APP_NAME}</span>
              <span className="block truncate text-[10px] font-semibold text-text-muted sm:text-xs">{COLLEGE_NAME}</span>
            </span>
          </Link>

          <ul className="hidden items-center gap-1 md:flex">
            {STUDENT_NAV.map((item) => {
              const active = isActive(pathname, item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={cn(
                      "rounded-md px-3 py-2 text-sm font-semibold whitespace-nowrap transition-colors lg:px-4",
                      active ? "bg-primary text-primary-fg" : "text-text-muted hover:bg-surface-2 hover:text-text",
                    )}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="flex items-center gap-1">
            <ThemeToggle variant="auto" className="rounded-lg [&>button]:rounded-md" />
            <Link
              href="/hostel/notices"
              aria-label={unreadNotices > 0 ? `Notices, ${unreadNotices} unread` : "Notices"}
              className="relative grid size-10 place-items-center rounded-lg text-text-muted hover:bg-surface-2 hover:text-text"
            >
              <Megaphone className="size-5" />
              {unreadNotices > 0 && (
                <span className="absolute top-1 right-1 grid min-w-4.5 place-items-center rounded-sm bg-primary px-1 text-[10px] font-bold text-primary-fg">
                  {unreadNotices > 9 ? "9+" : unreadNotices}
                </span>
              )}
            </Link>
            {/* Red is kept for urgent things, so unread counts are violet here. */}
            <NotificationBell userId={userId} className="rounded-lg" badgeClassName="rounded-sm bg-primary text-primary-fg" />
            <UserMenu user={user} avatarClassName="rounded-lg bg-none bg-primary text-primary-fg" />
          </div>
        </nav>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-6 pb-28 sm:px-6 sm:pt-10 md:pb-12">
        {children}
      </main>

      {/* Mobile bottom tab bar */}
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface pb-[env(safe-area-inset-bottom)] md:hidden">
        <ul className="grid grid-cols-4">
          {STUDENT_NAV.map((item) => {
            const active = isActive(pathname, item.href);
            const Icon = item.icon;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={cn(
                    "relative flex flex-col items-center gap-1 py-2.5 text-[11px] font-semibold transition-colors",
                    active ? "text-accent-text" : "text-text-muted",
                  )}
                >
                  {active && <span aria-hidden className="absolute inset-x-6 top-0 h-0.5 bg-accent-sky" />}
                  <Icon className="size-5" />
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
