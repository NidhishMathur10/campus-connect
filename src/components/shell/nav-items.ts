import {
  BarChart3,
  House,
  LayoutDashboard,
  Siren,
  Ticket,
  History,
  Megaphone,
  Mail,
  PackageSearch,
  ScanSearch,
  UsersRound,
  ClipboardCheck,
  Dumbbell,
  UtensilsCrossed,
  type LucideIcon,
} from "lucide-react";
import type { Role } from "@/config/roles";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  /** Optional sidebar heading; shown when it differs from the previous item. */
  group?: string;
}

const inGroup = (group: string, ...items: NavItem[]): NavItem[] => items.map((i) => ({ ...i, group }));

export const STUDENT_NAV: NavItem[] = [
  { href: "/", label: "Home", icon: House },
  { href: "/tickets", label: "Complaints", icon: Ticket },
  { href: "/hostel/mess", label: "Mess", icon: UtensilsCrossed },
  { href: "/lost-found", label: "Lost & Found", icon: PackageSearch },
];

const BOARD: NavItem = { href: "/staff", label: "Ticket Board", icon: LayoutDashboard };
const MY_JOBS: NavItem = { href: "/jobs", label: "My Jobs", icon: ClipboardCheck };
const ADVANCED: NavItem = { href: "/staff", label: "Advanced view", icon: LayoutDashboard };
const HISTORY: NavItem = { href: "/staff/history", label: "All Tickets", icon: History };
const INSIGHTS: NavItem = { href: "/insights", label: "Insights", icon: BarChart3 };
const ESCALATIONS: NavItem = { href: "/escalations", label: "Escalations", icon: Siren };
const EMAIL_LOG: NavItem = { href: "/email-log", label: "Notification log", icon: Mail };
const DIRECTORY: NavItem = { href: "/directory", label: "Staff directory", icon: UsersRound };
const LOST_FOUND: NavItem = { href: "/lost-found", label: "Lost & Found", icon: PackageSearch };
const LF_DESK: NavItem = { href: "/lost-found/desk", label: "Lost & Found desk", icon: ScanSearch };
const NOTICES: NavItem = { href: "/notices", label: "Notices", icon: Megaphone };
const SPORTS_DESK: NavItem = { href: "/sports", label: "Sports equipment", icon: Dumbbell };
const MESS_MENU: NavItem = { href: "/mess-menu", label: "Mess menu", icon: UtensilsCrossed };
const MESS_CHECKS: NavItem = { href: "/mess-checks", label: "Mess checks", icon: ClipboardCheck };


/** Sidebar items for every non-student role (must agree with ROUTE_ACCESS in config/roles). */
export const STAFF_NAV: Record<Exclude<Role, "student">, NavItem[]> = {
  staff: [...inGroup("My work", MY_JOBS), ...inGroup("Tickets", ADVANCED, HISTORY)],
  security_officer: [...inGroup("My work", MY_JOBS, ADVANCED), ...inGroup("Lost & Found", LF_DESK), ...inGroup("Updates", NOTICES, EMAIL_LOG)],
  arc: inGroup("Tickets", BOARD, HISTORY),
  sports_incharge: inGroup("Sports", SPORTS_DESK),
  // The daily four stay in view; everything else is folded under "More" (nothing is removed).
  warden: [BOARD, ESCALATIONS, MESS_CHECKS, NOTICES, ...inGroup("More", HISTORY, INSIGHTS, MESS_MENU, SPORTS_DESK, LOST_FOUND, DIRECTORY, EMAIL_LOG)],
  dean: [
    ...inGroup("Hostel", ESCALATIONS, INSIGHTS, BOARD, HISTORY, DIRECTORY),
    ...inGroup("Safety", LF_DESK, LOST_FOUND),
    ...inGroup("Sports", SPORTS_DESK),
    ...inGroup("Mess", MESS_MENU, MESS_CHECKS),
    ...inGroup("Admin", NOTICES, EMAIL_LOG),
  ],
};

/** The mess in-charge has a dashboard and a Tickets list (mess tickets on the board) instead of My Jobs. */
export const MESS_INCHARGE_NAV: NavItem[] = inGroup(
  "My work",
  { href: "/mess-desk", label: "Dashboard", icon: House },
  { href: "/staff", label: "Tickets", icon: Ticket },
  HISTORY,
);

/** Extra sidebar item for the mess in-charge (they share the generic staff role). */
export const MESS_COMMITTEE_NAV: NavItem[] = inGroup("Mess", MESS_MENU, MESS_CHECKS);

export function isActive(pathname: string, href: string, items?: NavItem[]): boolean {
  const matches = (h: string) => (h === "/" ? pathname === "/" : pathname === h || pathname.startsWith(`${h}/`));
  if (!matches(href)) return false;
  // "/staff" shouldn't light up on "/staff/history" when that has its own item.
  return !items?.some((i) => i.href.length > href.length && i.href.startsWith(href) && matches(i.href));
}
