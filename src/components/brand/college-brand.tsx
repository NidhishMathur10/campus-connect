import Image from "next/image";
import { APP_NAME, COLLEGE_NAME } from "@/config/college";
import { cn } from "@/lib/utils";

/** The official college badge (from zenithschool.ai) beside the app and college names. */
export function CollegeBrand({ textClassName }: { textClassName?: string }) {
  return (
    <span className="flex min-w-0 items-center gap-2">
      <Image src="/brand/zenith-badge.svg" alt="" width={30} height={33} priority unoptimized className="shrink-0" />
      <span className={cn("min-w-0 leading-tight", textClassName)}>
        <span className="block text-sm font-extrabold tracking-tight text-text sm:text-base">{APP_NAME}</span>
        <span className="block truncate text-[10px] font-semibold text-text-muted sm:text-xs">{COLLEGE_NAME}</span>
      </span>
    </span>
  );
}
