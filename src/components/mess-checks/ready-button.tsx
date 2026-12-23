"use client";

import { useState, useTransition } from "react";
import { BellRing, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useT } from "@/components/i18n/lang";
import { Button } from "@/components/ui/button";
import type { Meal } from "@/config/mess";
import { openStageEarly } from "@/lib/mess-checks/actions";

/** "Ready for check": one tap, then a quick confirm, opens the stage now and tells the committee. */
export function ReadyButton({ meal, stageId }: { meal: Meal; stageId: string }) {
  const t = useT();
  const [asking, setAsking] = useState(false);
  const [pending, start] = useTransition();

  if (!asking) {
    return (
      <Button type="button" onClick={() => setAsking(true)} className="h-12 w-full text-base font-bold">
        <BellRing /> {t("Ready for check")}
      </Button>
    );
  }
  return (
    <div className="space-y-2 rounded-lg border border-border bg-surface-2 p-3">
      <p className="text-sm font-bold text-text">{t("Open this check now?")}</p>
      <div className="grid grid-cols-[1fr_2fr] gap-2">
        <Button type="button" variant="outline" className="h-12" disabled={pending} onClick={() => setAsking(false)}>{t("Cancel")}</Button>
        <Button
          type="button"
          className="h-12 text-base font-bold"
          disabled={pending}
          onClick={() =>
            start(async () => {
              const res = await openStageEarly(meal, stageId);
              if (res.ok) toast.success(t("Opened. Committee members have been told."));
              else toast.error(t(res.error));
              setAsking(false);
            })
          }
        >
          {pending && <Loader2 className="animate-spin" />} {t("Yes, open now")}
        </Button>
      </div>
    </div>
  );
}
