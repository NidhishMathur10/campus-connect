import Image from "next/image";
import { cn } from "@/lib/utils";
import { APP_NAME } from "@/config/college";

/** The Zenith School of AI shield, with the app name beside it. */
export function Logo({ className, showText = true }: { className?: string; showText?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <Image src="/brand/zenith-badge.svg" alt={showText ? "" : APP_NAME} width={30} height={33} priority unoptimized className="shrink-0" />
      {showText && (
        <span className="text-lg font-extrabold tracking-tight text-text">{APP_NAME}</span>
      )}
    </span>
  );
}
