"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { RealtimeBoundary } from "@/components/shell/notification-bell";
import { useT } from "@/components/i18n/lang";
import { cn } from "@/lib/utils";
import type { Ticket } from "@/lib/types";

/**
 * Subscribes to Supabase Realtime and re-renders the server page when anything
 * changes. With `ticketId` it watches one ticket (row + events); without, it
 * watches every ticket the user can see. RLS decides what each user receives.
 */
export function useLiveTickets({
  ticketId,
  onTicketInsert,
}: {
  ticketId?: string;
  onTicketInsert?: (ticket: Ticket) => void;
} = {}): boolean {
  const router = useRouter();
  const [live, setLive] = useState(false);
  const onInsert = useRef(onTicketInsert);
  useEffect(() => {
    onInsert.current = onTicketInsert;
  }, [onTicketInsert]);

  useEffect(() => {
    const supabase = createClient();
    let timer: ReturnType<typeof setTimeout> | undefined;
    // Several events often arrive together (status + note): refresh once.
    const refresh = () => {
      clearTimeout(timer);
      timer = setTimeout(() => router.refresh(), 300);
    };

    // Unique name per mount: Strict Mode / several widgets must never share a subscribed channel.
    const channel = supabase
      .channel(`${ticketId ? `ticket-${ticketId}` : "tickets"}-${crypto.randomUUID()}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "ticket_events", ...(ticketId ? { filter: `ticket_id=eq.${ticketId}` } : {}) },
        refresh,
      )
      .on(
        "postgres_changes",
        { event: ticketId ? "UPDATE" : "*", schema: "public", table: "tickets", ...(ticketId ? { filter: `id=eq.${ticketId}` } : {}) },
        (payload) => {
          if (payload.eventType === "INSERT") onInsert.current?.(payload.new as Ticket);
          refresh();
        },
      )
      .subscribe((status) => setLive(status === "SUBSCRIBED"));

    return () => {
      clearTimeout(timer);
      supabase.removeChannel(channel);
    };
  }, [ticketId, router]);

  return live;
}

export function LiveBadge({ live, className }: { live: boolean; className?: string }) {
  const t = useT();
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold",
        live ? "bg-success-bg text-success-fg" : "bg-surface-2 text-text-muted",
        className,
      )}
      title={t(live ? "Updates appear automatically" : "Connecting to live updates…")}
    >
      <span className={cn("size-1.5 rounded-full", live ? "animate-pulse bg-success-fg" : "bg-text-muted")} />
      {t(live ? "Live" : "Connecting…")}
    </span>
  );
}

/** Live badge + auto-refresh. Omit `ticketId` to watch all visible tickets. */
export function LiveRefresh(props: { ticketId?: string; className?: string }) {
  return (
    <RealtimeBoundary fallback={<LiveBadge live={false} className={props.className} />}>
      <LiveRefreshInner {...props} />
    </RealtimeBoundary>
  );
}

function LiveRefreshInner({ ticketId, className }: { ticketId?: string; className?: string }) {
  const live = useLiveTickets({ ticketId });
  return <LiveBadge live={live} className={className} />;
}
