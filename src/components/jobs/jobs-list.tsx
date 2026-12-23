"use client";

import Link from "next/link";
import { useEffect, useMemo } from "react";
import { CheckCircle2, ChevronDown, ClipboardCheck, Languages, LayoutDashboard, UtensilsCrossed } from "lucide-react";
import { NotificationBell } from "@/components/shell/notification-bell";
import { UserMenu, type ShellUser } from "@/components/shell/user-menu";
import { Logo } from "@/components/brand/logo";
import { InstallApp, PushToggle } from "@/components/push/push-controls";
import type { JobsData, JobTicket } from "@/lib/jobs/types";
import { cn } from "@/lib/utils";
import { JobCard } from "./job-card";
import { useJobs } from "./jobs-provider";

/** Overdue or Urgent first, then work already started, then the nearest deadline. */
function sortJobs(jobs: JobTicket[], now: number): JobTicket[] {
  const hot = (j: JobTicket) =>
    j.priority === "Urgent" || (!j.sla_paused_at && !!j.sla_due_at && new Date(j.sla_due_at).getTime() < now);
  const due = (j: JobTicket) => (j.sla_due_at ? new Date(j.sla_due_at).getTime() : Number.POSITIVE_INFINITY);
  const started = (j: JobTicket) => j.status === "In Progress";
  return [...jobs].sort((a, b) => Number(hot(b)) - Number(hot(a)) || Number(started(b)) - Number(started(a)) || due(a) - due(b));
}

/** Campus (India) calendar day, as a number that only grows. */
const campusDay = (ms: number) => Math.floor((ms + 5.5 * 3600_000) / 86_400_000);

/** Today's work: urgent, started, reopened, due by tonight or in the next 12 hours (late shifts). Parts-waits can wait. */
function isToday(j: JobTicket, now: number): boolean {
  if (j.sla_paused_at) return false;
  if (j.priority === "Urgent" || j.status === "In Progress" || j.status === "Reopened") return true;
  if (!j.sla_due_at) return true;
  const due = new Date(j.sla_due_at).getTime();
  return due - now < 12 * 3600_000 || campusDay(due) <= campusDay(now);
}

export function JobsHeader({ userId, user }: { user: ShellUser; userId: string }) {
  const { t, lang, setLang } = useJobs();
  return (
    <header className="mb-4 flex items-center justify-between gap-2">
      <Link href="/jobs" aria-label={t.myJobs}>
        {/* Icon only on phones, so the account menu stays on screen. */}
        <Logo showText={false} className="sm:hidden" />
        <Logo className="hidden sm:flex" />
      </Link>
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => setLang(lang === "en" ? "hi" : "en")}
          aria-label={t.language}
          className="inline-flex h-11 items-center gap-1.5 rounded-full border border-border bg-surface px-4 text-base font-bold text-text hover:bg-surface-2"
        >
          <Languages className="size-4" /> {lang === "en" ? "हिंदी" : "English"}
        </button>
        <NotificationBell userId={userId} />
        <UserMenu user={user} />
      </div>
    </header>
  );
}

/** A folded group of cards, closed until tapped. */
function Fold({ label, jobs, open, actions }: { label: string; jobs: JobTicket[]; open?: boolean; actions: boolean }) {
  if (!jobs.length) return null;
  return (
    <details className="group mt-4" open={open}>
      <summary className="flex h-14 cursor-pointer list-none items-center justify-between rounded-2xl border border-border bg-surface px-4 text-lg font-bold text-text">
        <span>{label} · {jobs.length}</span>
        <ChevronDown className="size-5 transition-transform group-open:rotate-180" />
      </summary>
      <div className="mt-3 space-y-4">
        {jobs.map((job) => (
          <JobCard key={job.id} job={job} showActions={actions} />
        ))}
      </div>
    </details>
  );
}

const BIG_LINK = "flex h-14 items-center justify-center gap-2 rounded-2xl border border-border bg-surface text-lg font-bold text-text hover:bg-surface-2";

export function JobsList({ data, user, userId }: { data: JobsData; user: ShellUser; userId: string }) {
  const { t, lang, now, applyPatch, onServerData, requestHindi } = useJobs();

  // Fresh data from the server: forget the local "just did this" patches that have been saved.
  useEffect(() => onServerData(), [data, onServerData]);

  const { today, later, done } = useMemo(() => {
    const active = data.active.map(applyPatch).filter((j): j is JobTicket => !!j);
    const finishedNow = active.filter((j) => j.status === "Resolved");
    const open = sortJobs(active.filter((j) => j.status !== "Resolved"), now);
    const doneIds = new Set(data.doneToday.map((j) => j.id));
    return {
      today: open.filter((j) => isToday(j, now)),
      later: open.filter((j) => !isToday(j, now)),
      done: [...finishedNow.filter((j) => !doneIds.has(j.id)), ...data.doneToday.map(applyPatch).filter((j): j is JobTicket => !!j)],
    };
  }, [data, applyPatch, now]);

  // Hindi titles are made once per ticket on the server, only when someone switches to हिंदी.
  useEffect(() => {
    if (lang === "hi") requestHindi([...today, ...later]);
  }, [lang, today, later, requestHindi]);

  return (
    <>
      <JobsHeader user={user} userId={userId} />

      <div className="mb-3 flex items-center justify-between gap-3">
        <h1 className="text-3xl font-extrabold tracking-tight text-text">{t.today} · {today.length}</h1>
        {done.length > 0 && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-success-bg px-3 py-1.5 text-base font-bold text-success-fg">
            {done.length} <CheckCircle2 className="size-5" />
          </span>
        )}
      </div>

      {today.length === 0 ? (
        <div className="grid place-items-center gap-3 rounded-3xl border border-dashed border-border bg-surface p-8 text-center">
          <ClipboardCheck className="size-10 text-text-muted" />
          <p className="text-lg font-semibold text-text-muted">{t.emptyTodo}</p>
        </div>
      ) : (
        <div className="space-y-4">
          {today.map((job) => (
            <JobCard key={job.id} job={job} showActions />
          ))}
        </div>
      )}

      <Fold label={t.later} jobs={later} open={today.length === 0} actions />
      <Fold label={t.doneToday} jobs={done} actions={false} />

      <div className="mt-6 space-y-3">
        {user.subtitle === "Mess In-charge" && (
          <Link href="/mess-menu" className={BIG_LINK}>
            <UtensilsCrossed className="size-5" /> {t.messMenu}
          </Link>
        )}
        <Link href="/staff" className={BIG_LINK}>
          <LayoutDashboard className="size-5" /> {t.advanced}
        </Link>
        <PushToggle audience="staff" lang={lang} />
        <InstallApp lang={lang} />
      </div>
    </>
  );
}
