import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

const TONES = {
  violet: "border-violet-fg/25 bg-violet-bg text-violet-fg",
  info: "border-info-fg/25 bg-info-bg text-info-fg",
  success: "border-success-fg/25 bg-success-bg text-success-fg",
  warning: "border-warning-fg/25 bg-warning-bg text-warning-fg",
  /** Urgent things only. */
  danger: "border-danger-fg/25 bg-danger-bg text-danger-fg",
};
export type TileTone = keyof typeof TONES;

/** The tile colour that goes with a stat's text colour class. */
export function tileTone(textClass: string): TileTone {
  return (["danger", "warning", "success", "info"] as const).find((t) => textClass.includes(t)) ?? "violet";
}

/** Small tinted square behind a card's icon. */
export function IconTile({ icon: Icon, tone }: { icon: LucideIcon; tone: TileTone }) {
  return (
    <span className={cn("grid size-9 shrink-0 place-items-center rounded-lg border", TONES[tone])}>
      <Icon className="size-4.5" aria-hidden />
    </span>
  );
}
