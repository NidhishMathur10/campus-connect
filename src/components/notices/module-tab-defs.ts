import { Dumbbell, Megaphone, UtensilsCrossed, Wrench } from "lucide-react";
import type { ModuleTab } from "@/components/common/module-tabs";

/** Tab bars for the student Hostel pages; `unread` is the unread count on the Notices tab. */
export function hostelTabs(unread: number): ModuleTab[] {
  return [
    { value: "report", label: "Report a problem", icon: Wrench, href: "/hostel" },
    { value: "notices", label: "Notices", icon: Megaphone, href: "/hostel/notices", badge: unread },
    { value: "sports", label: "Sports equipment", icon: Dumbbell, href: "/hostel/sports" },
    { value: "mess", label: "Mess menu", icon: UtensilsCrossed, href: "/hostel/mess" },
  ];
}
