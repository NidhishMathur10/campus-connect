"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { Menu, Settings } from "lucide-react";
import { CollegeBrand } from "@/components/brand/college-brand";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import type { Role } from "@/config/roles";
import { isActive, MESS_COMMITTEE_NAV, MESS_INCHARGE_NAV, STAFF_NAV, type NavItem } from "./nav-items";
import { useT } from "@/components/i18n/lang";
import { NotificationBell } from "./notification-bell";
import { UserAvatar, UserMenu, type ShellUser } from "./user-menu";

function NavLinks({ items, pathname, onNavigate }: { items: NavItem[]; pathname: string; onNavigate?: () => void }) {
  const t = useT();
  const main = items.filter((i) => i.group !== "More");
  const more = items.filter((i) => i.group === "More");
  const list = (entries: NavItem[]) => (
    <ul className="space-y-0.5">
      {entries.map((item, idx) => {
        const heading = item.group && item.group !== "More" && item.group !== entries[idx - 1]?.group ? item.group : null;
        const active = isActive(pathname, item.href, items);
        const Icon = item.icon;
        return (
          <li key={item.href}>
            {heading && <p className={cn("eyebrow mb-1 px-3", idx > 0 && "mt-4")}>{t(heading)}</p>}
            <Link
              href={item.href}
              onClick={onNavigate}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-semibold transition-colors",
                active ? "bg-primary text-primary-fg" : "text-text-muted hover:bg-surface-accent hover:text-text",
              )}
            >
              <Icon className="size-4.5" />
              {t(item.label)}
            </Link>
          </li>
        );
      })}
    </ul>
  );
  if (!more.length) return list(main);
  return (
    <>
      {list(main)}
      {/* Less-used pages, folded away unless you are on one. */}
      <details className="mt-2" open={more.some((i) => isActive(pathname, i.href, items))}>
        <summary className="cursor-pointer rounded-lg px-3 py-2 text-sm font-semibold text-text-muted hover:bg-surface-accent">{t("More")}</summary>
        {list(more)}
      </details>
    </>
  );
}

/** Staff/admin layout: sidebar on laptop, pill top bar + slide-out menu on mobile. */
export function StaffShell({
  user,
  role,
  userId,
  children,
}: {
  user: ShellUser;
  /** The Security Officer (Lost & Found claims) and Sports In-charge get the notification bell. */
  userId: string;
  role: Exclude<Role, "student">;
  children: ReactNode;
}) {
  const inCharge = role === "staff" && user.subtitle === "Mess In-charge";
  const items = inCharge ? [...MESS_INCHARGE_NAV, ...MESS_COMMITTEE_NAV] : STAFF_NAV[role];
  // Workers get the bell on My Jobs; the mess in-charge has no My Jobs, so it sits here.
  const showBell = inCharge || role === "security_officer" || role === "sports_incharge";
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const t = useT();

  return (
    <div className="min-h-dvh lg:pl-64">
      {/* Desktop sidebar. h-dvh, not inset-y-0: the page fade-in transforms an ancestor, which would size a fixed box to the whole page. */}
      <aside className="fixed top-0 left-0 z-40 hidden h-dvh w-64 lg:block">
        <div className="flex h-full flex-col border-r border-border bg-surface p-3">
          <Link href={items[0]?.href ?? "/"} className="shrink-0 border-b border-border px-2 pt-1 pb-3">
            <CollegeBrand />
          </Link>

          {/* Only the links scroll, so the logo above and the theme/user controls below stay on short screens. */}
          <nav aria-label="Workspace" className="-mx-1 mt-3 mb-3 min-h-0 flex-1 overflow-y-auto overscroll-contain px-1 pb-1">
            <NavLinks items={items} pathname={pathname} />
          </nav>

          <div className="flex shrink-0 items-center gap-3 rounded-lg bg-surface-accent p-3">
            <UserAvatar name={user.fullName} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold text-text">{user.fullName}</p>
              <p className="truncate text-xs text-text-muted">{t(user.subtitle ?? user.roleLabel)}</p>
            </div>
            {showBell && <NotificationBell userId={userId} align="start" />}
            <UserMenu user={user} align="start" />
          </div>
        </div>
      </aside>

      {/* Mobile top bar */}
      <header className="sticky top-0 z-40 px-3 pt-3 lg:hidden">
        <nav className="flex h-14 items-center justify-between gap-2 rounded-lg border border-border bg-surface px-2">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" aria-label={t("Open menu")}>
                <Menu className="size-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-72 p-4">
              <SheetHeader className="p-0 pt-1">
                <SheetTitle asChild>
                  <div><CollegeBrand /></div>
                </SheetTitle>
              </SheetHeader>
              <nav aria-label="Workspace" className="-mx-1 min-h-0 flex-1 overflow-y-auto overscroll-contain px-1 pb-1">
                <NavLinks items={items} pathname={pathname} onNavigate={() => setOpen(false)} />
              </nav>
            </SheetContent>
          </Sheet>
          <CollegeBrand textClassName="hidden min-[420px]:block" />
          <div className="flex items-center gap-1">
            {showBell && <NotificationBell userId={userId} />}
            {(role === "staff" || role === "security_officer") && (
              <Link href="/profile" className="inline-flex h-10 items-center gap-1.5 rounded-lg px-2.5 text-sm font-bold text-text hover:bg-surface-2">
                <Settings className="size-4" /> {t("Profile")}
              </Link>
            )}
            <UserMenu user={user} />
          </div>
        </nav>
      </header>

      <main className="mx-auto w-full max-w-7xl px-4 pt-6 pb-12 sm:px-8 lg:pt-10">{children}</main>
    </div>
  );
}
