// The check-in's colour per idea, shared so habit cards use the same tones (moved unchanged from checkin-flow.tsx).

import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

/** One colour per idea, used on every check-in screen so the same thing always looks the same. */
export const TONE = {
  bed: "bg-indigo-100 text-indigo-600 dark:bg-indigo-400/15 dark:text-indigo-300",
  asleep: "bg-sky-100 text-sky-700 dark:bg-sky-400/15 dark:text-sky-300",
  night: "bg-violet-100 text-violet-600 dark:bg-violet-400/15 dark:text-violet-300",
  wake: "bg-orange-100 text-orange-600 dark:bg-orange-400/15 dark:text-orange-300",
  pill: "bg-rose-100 text-rose-600 dark:bg-rose-400/15 dark:text-rose-300",
  day: "bg-teal-100 text-teal-700 dark:bg-teal-400/15 dark:text-teal-300",
  provider: "bg-blue-100 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300",
  mood: "bg-amber-100 text-amber-700 dark:bg-amber-400/15 dark:text-amber-300",
} as const;
export type Tone = keyof typeof TONE;

/** A coloured rounded square with an icon in it. */
export function IconBadge({ icon: Icon, tone, className }: { icon: LucideIcon; tone: Tone; className?: string }) {
  return (
    <span className={cn("flex size-7 shrink-0 items-center justify-center rounded-lg", TONE[tone], className)}>
      <Icon className="size-4" aria-hidden="true" />
    </span>
  );
}
