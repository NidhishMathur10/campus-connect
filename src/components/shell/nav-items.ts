import {
  BarChart3,
  House,
  LayoutDashboard,
  ShieldCheck,
  Siren,
  Ticket,
  Building2,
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
  /** Shorter label for the mobile bottom bar. */
  shortLabel?: string;
  icon: LucideIcon;
  /** Optional sidebar heading; shown when it differs from the previous item (dean only). */
  group?: string;
}

const inGroup = (group: string, ...items: NavItem[]): NavItem[] => items.map((i) => ({ ...i, group }));

export const STUDENT_NAV: NavItem[] = [
  { href: "/", label: "Home", icon: House },
  { href: "/hostel", label: "Hostel", icon: Building2 },
  { href: "/safety", label: "Safety", icon: ShieldCheck },
  { href: "/tickets", label: "My Tickets", icon: Ticket },
  { href: "/lost-found", label: "Lost & Found", shortLabel: "Lost/Found", icon: PackageSearch },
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


/** Sidebar items for every non-student role (must agree with ROUTE_ACCESS in config/roles). */
export const STAFF_NAV: Record<Exclude<Role, "student">, NavItem[]> = {
  staff: [MY_JOBS, ADVANCED, HISTORY],
  security_officer: [MY_JOBS, ADVANCED, LF_DESK, NOTICES, EMAIL_LOG],
  arc: [BOARD, HISTORY],
  sports_incharge: [SPORTS_DESK],
  warden: [BOARD, HISTORY, NOTICES, INSIGHTS, ESCALATIONS, DIRECTORY, SPORTS_DESK, MESS_MENU, LOST_FOUND, EMAIL_LOG],
  dean: [
    ...inGroup("Hostel", ESCALATIONS, INSIGHTS, BOARD, HISTORY, DIRECTORY),
    ...inGroup("Safety", LF_DESK, LOST_FOUND),
    ...inGroup("Sports", SPORTS_DESK),
    ...inGroup("Mess", MESS_MENU),
    ...inGroup("Admin", NOTICES, EMAIL_LOG),
  ],
};

/** Extra sidebar item for Mess Committee staff (they share the generic staff role). */
export const MESS_COMMITTEE_NAV: NavItem[] = [MESS_MENU];

export function isActive(pathname: string, href: string, items?: NavItem[]): boolean {
  const matches = (h: string) => (h === "/" ? pathname === "/" : pathname === h || pathname.startsWith(`${h}/`));
  if (!matches(href)) return false;
  // "/staff" shouldn't light up on "/staff/history" when that has its own item.
  return !items?.some((i) => i.href.length > href.length && i.href.startsWith(href) && matches(i.href));
}
