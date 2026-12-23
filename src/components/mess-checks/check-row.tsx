import { T } from "@/components/i18n/lang";
import { CheckCircle2, CircleDashed, Clock, XCircle } from "lucide-react";
import { clockOf, type BoardItem } from "@/config/mess-checks";

const STATE = {
  upcoming: { icon: Clock, text: "Not open yet", tone: "text-text-muted" },
  open: { icon: CircleDashed, text: "Waiting to be checked", tone: "text-accent-text" },
  missed: { icon: XCircle, text: "Missed", tone: "text-danger-fg" },
  off: { icon: CircleDashed, text: "Checks had not started", tone: "text-text-muted" },
};

/** One checklist line: what happened, who, when, and the photo if the viewer may see it. */
export function CheckRow({ item, children }: { item: BoardItem; children?: React.ReactNode }) {
  const r = item.record;
  const s = r
    ? r.passed
      ? { icon: CheckCircle2, text: "Passed", tone: "text-success-fg" }
      : { icon: XCircle, text: "Failed", tone: "text-danger-fg" }
    : STATE[item.state as keyof typeof STATE];
  const Icon = s.icon;
  return (
    <li className="space-y-2 px-4 py-3">
      <div className="flex items-start gap-3">
        <Icon className={`mt-0.5 size-4.5 shrink-0 ${s.tone}`} aria-hidden />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold text-text"><T k={item.label} /></p>
          <p className="text-xs text-text-muted">
            <span className={`font-bold ${s.tone}`}><T k={s.text} /></span>
            {r && <> · {r.mine ? <T k="You" /> : r.checker_role === "warden" ? <T k="Warden" /> : r.checker_name} · {clockOf(r.checked_at)}</>}
          </p>
          {r?.note && <p className="mt-1 text-sm text-text">{r.note}</p>}
          {r?.photo_deleted_at && <p className="mt-1 text-xs text-text-muted"><T k="Photo deleted after 60 days" /></p>}
        </div>
        {r?.photoUrl && (
          <a href={r.photoUrl} target="_blank" rel="noreferrer" className="shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={r.photoUrl} alt={`Photo for ${item.label}`} className="size-14 rounded-lg border border-border object-cover" />
          </a>
        )}
      </div>
      {children}
    </li>
  );
}
