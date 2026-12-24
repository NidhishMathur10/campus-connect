import type { Department } from "./routing";
import type { Role } from "./roles";

export const DEMO_PASSWORD = "demo1234";

export interface DemoAccount {
  /** Username typed on the login page: roll number for students, staff ID for others. */
  loginId: string;
  fullName: string;
  role: Role;
  department?: Department;
  rollNo?: string;
  hostel?: string;
  wing?: string;
  room?: string;
  /** Part before the "@" of the college email (domain: COLLEGE_EMAIL_DOMAIN). Students use their roll number. */
  emailLocal: string;
  /** Short caption under the quick-login button. */
  caption: string;
  /** Seeded as a real account (for realistic data) but not shown as a quick-login button. */
  hidden?: boolean;
  /** Which quick-login group to show under, when not the one for the role. Looks only; no extra permissions. */
  loginGroup?: string;
  /** Staff: buildings they cover — auto-assignment tries these first. */
  preferredBuildings?: string[];
  /** Staff: seeded as on leave (skipped by auto-assignment). */
  onLeave?: boolean;
}

export const DEMO_ACCOUNTS: DemoAccount[] = [
  // Students
  { loginId: "2616400101", emailLocal: "2616400101", rollNo: "2616400101", fullName: "Aarav Mehta", role: "student", hostel: "New Hostel", wing: "Boys Wing", room: "204", caption: "New Hostel · Room 204" },
  { loginId: "2616400102", emailLocal: "2616400102", rollNo: "2616400102", fullName: "Priya Singh", role: "student", hostel: "Old Hostel", wing: "Girls Wing", room: "G-108", caption: "Old Hostel · Girls Wing" },
  { loginId: "2616400103", emailLocal: "2616400103", rollNo: "2616400103", fullName: "Rahul Verma", role: "student", hostel: "Old Hostel", wing: "Boys Wing", room: "B-305", caption: "Old Hostel · Boys Wing" },
  // Aarav's roommate (same room 204) — for the roommate "Me too" demo
  { loginId: "2616400104", emailLocal: "2616400104", rollNo: "2616400104", fullName: "Kabir Khanna", role: "student", hostel: "New Hostel", wing: "Boys Wing", room: "204", caption: "New Hostel · Room 204 (Aarav's roommate)" },
  // Other New Hostel 2nd-floor students: they only exist to make the seeded floor-level water-pressure pattern realistic.
  { loginId: "2616400105", emailLocal: "2616400105", rollNo: "2616400105", fullName: "Vikram Joshi", role: "student", hostel: "New Hostel", wing: "Boys Wing", room: "207", caption: "New Hostel · Room 207", hidden: true },
  { loginId: "2616400106", emailLocal: "2616400106", rollNo: "2616400106", fullName: "Ishaan Gupta", role: "student", hostel: "New Hostel", wing: "Boys Wing", room: "212", caption: "New Hostel · Room 212", hidden: true },
  { loginId: "2616400107", emailLocal: "2616400107", rollNo: "2616400107", fullName: "Dev Malhotra", role: "student", hostel: "New Hostel", wing: "Boys Wing", room: "219", caption: "New Hostel · Room 219", hidden: true },
  { loginId: "2616400108", emailLocal: "2616400108", rollNo: "2616400108", fullName: "Ananya Rao", role: "student", hostel: "Old Hostel", wing: "Girls Wing", room: "G-110", caption: "Old Hostel · Room G-110", hidden: true },
  { loginId: "2616400109", emailLocal: "2616400109", rollNo: "2616400109", fullName: "Sahil Bansal", role: "student", hostel: "Old Hostel", wing: "Boys Wing", room: "B-210", caption: "Old Hostel · Room B-210", hidden: true },
  // Department staff
  { loginId: "ramesh", emailLocal: "ramesh", fullName: "Ramesh", role: "staff", department: "Estate / Maintenance", preferredBuildings: ["Old Hostel", "Block A"], caption: "Estate / Maintenance" },
  { loginId: "mahesh", emailLocal: "mahesh", fullName: "Mahesh", role: "staff", department: "Estate / Maintenance", preferredBuildings: ["Block B", "Block C"], caption: "Estate / Maintenance" },
  { loginId: "suresh", emailLocal: "suresh", fullName: "Suresh", role: "staff", department: "Electrical Maintenance", preferredBuildings: ["New Hostel", "Block A"], caption: "Electrical" },
  { loginId: "dinesh", emailLocal: "dinesh", fullName: "Dinesh", role: "staff", department: "Electrical Maintenance", preferredBuildings: ["Old Hostel", "Block B", "Block C"], caption: "Electrical" },
  { loginId: "kamla", emailLocal: "kamla", fullName: "Kamla", role: "staff", department: "Housekeeping", preferredBuildings: ["Old Hostel"], caption: "Housekeeping" },
  { loginId: "sunita", emailLocal: "sunita", fullName: "Sunita", role: "staff", department: "Housekeeping", preferredBuildings: ["New Hostel"], onLeave: true, caption: "Housekeeping" },
  { loginId: "rohit", emailLocal: "rohit", fullName: "Rohit", role: "staff", department: "IT Cell", preferredBuildings: ["Block A", "Block B"], caption: "IT Cell" },
  { loginId: "ankit", emailLocal: "ankit", fullName: "Ankit", role: "staff", department: "IT Cell", preferredBuildings: ["New Hostel", "Old Hostel"], caption: "IT Cell" },
  { loginId: "sharma", emailLocal: "mr.sharma", fullName: "Mr. Sharma", role: "staff", department: "Mess In-charge", caption: "Mess In-charge", loginGroup: "Admins" },
  // Safety & Security
  { loginId: "yadav", emailLocal: "mr.yadav", fullName: "Mr. Yadav – Security Officer", role: "security_officer", department: "Security Office", caption: "Security Office" },
  { loginId: "mehra", emailLocal: "dr.mehra", fullName: "Dr. Mehra – Anti-Ragging Committee Nodal Officer", role: "arc", department: "Anti-Ragging Committee", caption: "Anti-Ragging Committee" },
  // Sports
  { loginId: "singh", emailLocal: "mr.singh", fullName: "Mr. Singh – Sports In-charge", role: "sports_incharge", caption: "Sports In-charge" },
  // Admins
  { loginId: "rao", emailLocal: "mr.rao", fullName: "Mr. Rao", role: "warden", department: "Warden (manual triage)", caption: "Warden" },
  { loginId: "iyer", emailLocal: "dr.iyer", fullName: "Dr. Iyer", role: "dean", caption: "Dean of Student Affairs" },
];

export const DEMO_GROUPS: { label: string; roles: Role[] }[] = [
  { label: "Students", roles: ["student"] },
  { label: "Staff", roles: ["staff"] },
  { label: "Safety & Security", roles: ["security_officer", "arc"] },
  { label: "Sports", roles: ["sports_incharge"] },
  { label: "Admins", roles: ["warden", "dean"] },
];

/** The college email of a demo account. */
export function demoAccountEmail(a: Pick<DemoAccount, "emailLocal">, domain: string): string {
  return `${a.emailLocal}@${domain}`.toLowerCase();
}

/** Is this one of the seeded demo accounts' addresses? (Their emails can be redirected to DEMO_NOTIFY_EMAIL.) */
export function isDemoEmail(email: string, domain: string): boolean {
  const e = email.trim().toLowerCase();
  return DEMO_ACCOUNTS.some((a) => demoAccountEmail(a, domain) === e);
}

export interface DemoLogin {
  password: string;
  groups: typeof DEMO_GROUPS;
  accounts: DemoAccount[];
}

/**
 * Quick-login buttons for the login page. Server only: SHOW_DEMO_LOGIN is read at request time and is
 * off unless it is exactly "true", so a live site never sends the demo list or password to the browser.
 */
export function demoLogin(): DemoLogin | null {
  if (process.env.SHOW_DEMO_LOGIN !== "true") return null;
  return { password: DEMO_PASSWORD, groups: DEMO_GROUPS, accounts: DEMO_ACCOUNTS.filter((a) => !a.hidden) };
}
