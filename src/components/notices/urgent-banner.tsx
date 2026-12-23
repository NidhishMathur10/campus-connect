"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { Check, Loader2, Siren } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { acknowledgeNotice } from "@/lib/notices/actions";
import type { Notice } from "@/lib/types";

export interface BannerNotice extends Pick<Notice, "id" | "title" | "title_hi" | "summary" | "body" | "body_hi" | "created_at"> {
  href: string;
}

/** Red banner for urgent alerts, shown until the student taps "Got it" or the alert expires. */
export function UrgentBanner({ notices, allHref }: { notices: BannerNotice[]; allHref?: string }) {
  const [hidden, setHidden] = useState<string[]>([]);
  const visible = notices.filter((n) => !hidden.includes(n.id));
  if (visible.length === 0) return null;
  return (
    <div className="mb-4 space-y-2" role="alert">
      {visible.map((n) => (
        <BannerItem key={n.id} notice={n} onDone={() => setHidden((h) => [...h, n.id])} />
      ))}
      {allHref && (
        <Link href={allHref} className="block w-fit px-2 py-1 text-sm font-bold text-accent-text hover:underline">
          View all notices →
        </Link>
      )}
    </div>
  );
}

function BannerItem({ notice, onDone }: { notice: BannerNotice; onDone: () => void }) {
  const [pending, start] = useTransition();
  const [hindi, setHindi] = useState(false);
  const canHindi = !!notice.body_hi;
  const title = hindi ? notice.title_hi || notice.title : notice.title;

  function gotIt() {
    start(async () => {
      const res = await acknowledgeNotice(notice.id);
      if (res.ok) onDone();
      else toast.error(res.error);
    });
  }

  return (
    <div className="animate-slide-up flex items-center gap-2 rounded-lg bg-urgent-strip py-2 pr-2 pl-3 text-urgent-strip-fg">
      <Siren className="size-5 shrink-0" aria-hidden />
      {/* The title opens the full notice. */}
      <Link href={notice.href} lang={hindi ? "hi" : "en"} className="min-w-0 flex-1 text-sm leading-snug font-bold underline-offset-2 hover:underline">
        <span className="sr-only">Urgent alert: </span>
        <span className="line-clamp-3">{title}</span>
      </Link>
      {canHindi && (
        <button type="button" onClick={() => setHindi((h) => !h)} className="shrink-0 rounded-md px-2 py-1.5 text-xs font-bold underline-offset-2 hover:underline">
          {hindi ? "EN" : "हिन्दी"}
        </button>
      )}
      <Button size="sm" onClick={gotIt} disabled={pending} className="shrink-0 rounded-md bg-urgent-strip-fg text-urgent-strip hover:bg-urgent-strip-fg/90">
        {pending ? <Loader2 className="animate-spin" /> : <Check />} Got it
      </Button>
    </div>
  );
}
