// "Did it help?" for a habit card (HAB-08): the patient's own diary numbers on the nights the card was done,
// against the 2 weeks before. Plain numbers, never a score, and always "linked, not proof" (principles 4, 7).

import { MIN_NIGHTS_EACH_SIDE } from "@/core/habits";
import type { TrialResult, TrialVerdict } from "@/core/habit-trials";
import { formatDuration } from "@/core/time";
import { cn } from "@/lib/utils";

const HEADLINE: Record<Exclude<TrialVerdict, "early">, string> = {
  better: "Linked to better sleep",
  worse: "Linked to worse sleep",
  mixed: "Some better, some worse",
  same: "No clear change",
};

export function TrialResultView({ r }: { r: TrialResult }) {
  if (r.verdict === "early") {
    return (
      <p className="text-sm text-muted-foreground">
        Too early to tell. SleepSnap compares once there are {MIN_NIGHTS_EACH_SIDE} nights with the card and{" "}
        {MIN_NIGHTS_EACH_SIDE} from the 2 weeks before.
      </p>
    );
  }
  return (
    <div>
      <p className="font-semibold">{HEADLINE[r.verdict]}</p>
      <ul className="mt-2 space-y-1.5">
        {r.changes.map((c) => (
          <li key={c.key} className="flex items-baseline justify-between gap-3 text-sm">
            <span className="text-muted-foreground">{c.label}</span>
            <span className="tabular-nums whitespace-nowrap">
              {formatDuration(c.before)} → <span className={cn("font-semibold", c.better === true && "text-good")}>{formatDuration(c.during)}</span>
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-xs text-muted-foreground">
        {r.during.nights} nights you did it vs {r.before.nights} nights in the 2 weeks before. Linked, not proof.
      </p>
    </div>
  );
}
