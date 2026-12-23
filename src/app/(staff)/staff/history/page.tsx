import { T } from "@/components/i18n/lang";
import { staffLang } from "@/lib/i18n/server";
import { translate } from "@/lib/i18n/staff";
import type { Metadata } from "next";
import Link from "next/link";
import { Search } from "lucide-react";
import { PageHeader } from "@/components/common/page-header";
import { HistoryView } from "@/components/staff/history-view";
import { Button } from "@/components/ui/button";
import { HOSTEL_CATEGORIES, SECURITY_CATEGORIES } from "@/config/routing";
import { TICKET_STATUSES } from "@/config/statuses";
import { requireProfile } from "@/lib/auth";
import { normaliseTicketNo } from "@/lib/format";
import {
  getStaffTicketDetail,
  listAssignableStaff,
  listTicketHistory,
  parseHistoryFilters,
} from "@/lib/tickets/staff-queries";

export const metadata: Metadata = { title: "All Tickets" };

const field =
  "h-10 w-full rounded-full border border-border bg-surface px-3.5 text-sm text-text outline-none focus-visible:ring-3 focus-visible:ring-ring/50";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="space-y-1">
      <span className="eyebrow block px-1"><T k={label} /></span>
      {children}
    </label>
  );
}

export default async function HistoryPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const profile = await requireProfile(["staff", "security_officer", "arc", "warden", "dean"]);
  const sp = await searchParams;
  const filters = parseHistoryFilters(sp);
  const selected = sp.t ? normaliseTicketNo(sp.t) : null;
  const viewer = { id: profile.id, role: profile.role, department: profile.department };

  const [tickets, staff, detail] = await Promise.all([
    listTicketHistory(viewer, filters),
    listAssignableStaff(),
    selected ? getStaffTicketDetail(selected, viewer) : Promise.resolve(null),
  ]);

  const categories =
    profile.role === "warden"
      ? HOSTEL_CATEGORIES
        : profile.role === "security_officer" || profile.role === "arc"
          ? SECURITY_CATEGORIES
          : [...new Set<string>([...HOSTEL_CATEGORIES, ...(profile.role === "dean" ? SECURITY_CATEGORIES : [])])];
  const assignees =
    ["staff", "security_officer", "arc"].includes(profile.role)
      ? staff.filter((s) => s.department === profile.department)
      : staff;

  // <option> can only hold text, so these are translated here rather than with <T>.
  const lang = await staffLang(profile);
  const t = (s: string) => translate(lang, s);

  return (
    <>
      <PageHeader
        eyebrow={t("History")}
        title={t("All Tickets")}
        description={t("Every ticket you can see — including Closed and Merged — with ratings.")}
      />

      {/* Plain GET form: filters live in the URL, so they can be shared and survive refresh. */}
      <form className="mb-5 grid animate-slide-up gap-3 rounded-3xl border border-border bg-surface p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-4">
        <Field label="Ticket no. or text">
          <input name="q" defaultValue={filters.q ?? ""} placeholder="CC-1004" className={field} />
        </Field>
        <Field label="Status">
          <select name="status" defaultValue={filters.status ?? ""} className={field}>
            <option value="">{t("All statuses")}</option>
            {TICKET_STATUSES.map((s) => (
              <option key={s} value={s}>{t(s)}</option>
            ))}
          </select>
        </Field>
        <Field label="Category">
          <select name="category" defaultValue={filters.category ?? ""} className={field}>
            <option value="">{t("All categories")}</option>
            {categories.map((c) => (
              <option key={c} value={c}>{t(c)}</option>
            ))}
          </select>
        </Field>
        <Field label="Assignee">
          <select name="assignee" defaultValue={filters.assignee ?? ""} className={field}>
            <option value="">{t("Anyone")}</option>
            {assignees.map((s) => (
              <option key={s.id} value={s.id}>{s.full_name}{profile.role === "staff" ? "" : ` · ${s.department}`}</option>
            ))}
          </select>
        </Field>
        <Field label="Reported from">
          <input type="date" name="from" defaultValue={filters.from ?? ""} className={field} />
        </Field>
        <Field label="Reported to">
          <input type="date" name="to" defaultValue={filters.to ?? ""} className={field} />
        </Field>
        <Field label="Rating">
          <select name="rating" defaultValue={filters.rating ?? ""} className={field}>
            <option value="">{t("Any")}</option>
            {[5, 4, 3, 2, 1].map((n) => (
              <option key={n} value={n}>{"★".repeat(n)} ({n})</option>
            ))}
            <option value="unrated">{t("Closed, not rated")}</option>
          </select>
        </Field>
        <div className="flex items-end gap-2">
          <Button type="submit" className="flex-1"><Search /> {t("Apply")}</Button>
          <Button variant="ghost" asChild><Link href="/staff/history">{t("Clear")}</Link></Button>
        </div>
      </form>

      <HistoryView tickets={tickets} staff={staff} viewer={viewer} selectedTicketNo={selected} detail={detail} />
    </>
  );
}
