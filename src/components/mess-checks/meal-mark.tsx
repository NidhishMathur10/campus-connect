import { T } from "@/components/i18n/lang";
import { clockOf, type MealMark } from "@/config/mess-checks";

/** The stamp students see. "Checked" only when every item passed; a problem stays visible even after the fix. */
export function MealMarkStamp({ mark }: { mark: MealMark | undefined }) {
  if (!mark) return null;
  if (mark.kind === "problem") {
    return <p className="w-fit shrink-0 rounded-md border-2 border-warning-fg bg-warning-bg px-2 py-1 text-xs font-extrabold text-warning-fg"><T k="! Problem found" /></p>;
  }
  return (
    <p className="w-fit shrink-0 -rotate-6 rounded-md border-2 border-dashed border-success-fg px-2 py-1 text-center text-xs font-extrabold text-success-fg">
      <T k="✓ Checked" />
      <span className="block">{clockOf(mark.at)}</span>
    </p>
  );
}
