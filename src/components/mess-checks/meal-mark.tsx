import { T } from "@/components/i18n/lang";
import { CHECKED_BY_LABEL, clockOf, type MealMark } from "@/config/mess-checks";

/** The stamp students see. "Checked" only when every item passed; a problem stays visible even after the fix. */
export function MealMarkStamp({ mark }: { mark: MealMark | undefined }) {
  if (!mark) return null;
  if (mark.kind === "problem") {
    return (
      <p className="w-fit max-w-44 shrink-0 rounded-md border-2 border-warning-fg bg-warning-bg px-2 py-1 text-center text-xs font-extrabold text-warning-fg">
        <T k="! Problem found" />
        <span className="block font-semibold"><T k={CHECKED_BY_LABEL[mark.by]} /></span>
      </p>
    );
  }
  return (
    <p className="w-fit max-w-44 shrink-0 -rotate-6 rounded-md border-2 border-dashed border-success-fg px-2 py-1 text-center text-xs font-extrabold text-success-fg">
      ✓ <T k={CHECKED_BY_LABEL[mark.by]} />
      <span className="block">{clockOf(mark.at)}</span>
    </p>
  );
}
