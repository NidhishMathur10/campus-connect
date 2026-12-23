"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { Megaphone } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { COLLEGE_NAME } from "@/config/college";
import { cn } from "@/lib/utils";
import { isActive, STUDENT_NAV } from "./nav-items";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { NotificationBell } from "./notification-bell";
import { UserMenu, type ShellUser } from "./user-menu";

/** Student layout: floating pill navbar on top, bottom tab bar on mobile. */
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
        <nav className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 rounded-full border border-border/80 bg-surface/90 py-2 pr-2 pl-4 shadow-float backdrop-blur">
          <Link href="/" aria-label="Home" className="flex min-w-0 items-center gap-3">
            <Logo showText={false} className="min-[400px]:hidden" />
            <Logo className="hidden min-[400px]:inline-flex" />
            <span className="hidden truncate rounded-full bg-surface-accent px-2.5 py-1 text-xs font-semibold text-text-muted lg:inline">
              {COLLEGE_NAME}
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
                      "rounded-full px-3 py-2 text-sm font-semibold whitespace-nowrap transition-colors lg:px-4",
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
            <ThemeToggle variant="auto" />
            <Link
              href="/hostel/notices"
              aria-label={unreadNotices > 0 ? `Notices, ${unreadNotices} unread` : "Notices"}
              className="relative grid size-10 place-items-center rounded-full text-text-muted hover:bg-surface-2 hover:text-text"
            >
              <Megaphone className="size-5" />
              {unreadNotices > 0 && (
                <span className="absolute top-1 right-1 grid min-w-4.5 place-items-center rounded-full bg-danger-solid px-1 text-[10px] font-bold text-danger-solid-fg">
                  {unreadNotices > 9 ? "9+" : unreadNotices}
                </span>
              )}
            </Link>
            <NotificationBell userId={userId} />
            <UserMenu user={user} />
          </div>
        </nav>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-6 pb-28 sm:px-6 sm:pt-10 md:pb-12">
        {children}
      </main>

      {/* Mobile bottom tab bar */}
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden">
        <ul className="grid grid-cols-4">
          {STUDENT_NAV.map((item) => {
            const active = isActive(pathname, item.href);
            const Icon = item.icon;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={cn(
                    "flex flex-col items-center gap-1 py-2.5 text-[11px] font-semibold transition-colors",
                    active ? "text-text" : "text-text-muted",
                  )}
                >
                  <span
                    className={cn(
                      "grid h-7 w-12 place-items-center rounded-full transition-colors",
                      active && "bg-surface-accent-2",
                    )}
                  >
                    <Icon className="size-5" />
                  </span>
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
