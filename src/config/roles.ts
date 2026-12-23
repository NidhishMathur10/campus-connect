export const ROLES = [
  "student",
  "staff",
  "warden",
  "dean",
  "security_officer",
  "arc",
  "sports_incharge",
] as const;
export type Role = (typeof ROLES)[number];

export const ROLE_LABELS: Record<Role, string> = {
  student: "Student",
  staff: "Staff",
  warden: "Warden",
  dean: "Dean of Student Affairs",
  security_officer: "Security Officer",
  arc: "Anti-Ragging Committee",
  sports_incharge: "Sports In-charge",
};

export function isRole(value: unknown): value is Role {
  return typeof value === "string" && (ROLES as readonly string[]).includes(value);
}

/** Where each role lands after login. */
export const ROLE_HOME: Record<Role, string> = {
  student: "/",
  staff: "/jobs",
  security_officer: "/jobs",
  arc: "/staff",
  sports_incharge: "/sports",
  warden: "/staff",
  dean: "/escalations",
};

/**
 * Which roles may open which route prefixes. First match wins (longest prefixes first).
 * Routes not listed here are open to every signed-in user.
 */
export const ROUTE_ACCESS: { prefix: string; roles: Role[] }[] = [
  { prefix: "/jobs", roles: ["staff", "security_officer"] },
  // The page itself also requires the Mess In-charge department.
  { prefix: "/mess-desk", roles: ["staff"] },
  { prefix: "/staff", roles: ["staff", "security_officer", "arc", "warden", "dean"] },
  { prefix: "/lost-found/desk", roles: ["security_officer", "dean"] },
  { prefix: "/lost-found", roles: ["student", "security_officer", "warden", "dean"] },
  { prefix: "/notices", roles: ["warden", "dean", "security_officer"] },
  { prefix: "/insights", roles: ["warden", "dean"] },
  { prefix: "/escalations", roles: ["warden", "dean"] },
  { prefix: "/email-log", roles: ["warden", "dean", "security_officer"] },
  { prefix: "/directory", roles: ["warden", "dean"] },
  { prefix: "/mess-menu", roles: ["staff", "warden", "dean"] },
  { prefix: "/mess-checks", roles: ["staff", "warden", "dean"] },
  { prefix: "/sports", roles: ["sports_incharge", "warden", "dean"] },
  { prefix: "/hostel", roles: ["student"] },
  { prefix: "/safety", roles: ["student"] },
  { prefix: "/report", roles: ["student"] },
  { prefix: "/tickets", roles: ["student"] },
];

export function canAccess(role: Role, pathname: string): boolean {
  if (pathname === "/") return role === "student";
  const rule = ROUTE_ACCESS.find(
    (r) => pathname === r.prefix || pathname.startsWith(`${r.prefix}/`),
  );
  return rule ? rule.roles.includes(role) : true;
}

/** Routes for signed-out users (signed-in users get sent to their home). */
export const PUBLIC_ROUTES = ["/login", "/signup"];

/** Routes anyone can open, signed in or not (prefix match). */
export const OPEN_ROUTES = ["/account-issue"];

/** Exact paths anyone can open, signed in or not ("/track" is public; "/track/CC-1001" needs login). */
export const OPEN_EXACT_ROUTES = ["/track"];
