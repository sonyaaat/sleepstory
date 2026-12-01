// The paper deck's sticker calendar, in the app (HAB-08): one square per evening of the card's 14 days.
// A sticker when the card was done, and that night's sleep-quality face from the check-in, so the face
// stickers testers asked for come without any extra question.

import { Annoyed, Frown, Laugh, Meh, Smile } from "lucide-react";
import { CardBadge } from "@/components/habits/card-look";
import { TRIAL_DAYS } from "@/core/habit-cards";
import { trialEvenings, type HabitTrial } from "@/core/habit-trials";
import { QUALITY_LABELS, type Night } from "@/core/schema";
import { addDays, formatDate } from "@/core/time";
import { cn } from "@/lib/utils";

/** The same faces as the check-in's sleep quality, very poor to very good. */
const FACES = [Frown, Annoyed, Meh, Smile, Laugh];

export function StickerCalendar({ trial, nights, today }: { trial: HabitTrial; nights: Night[]; today: string }) {
  const byDate = new Map(nights.map((n) => [n.date, n]));
  const lastNight = addDays(today, -1);
  return (
    <figure>
      <ol className="grid grid-cols-7 gap-1.5" aria-label={`Your ${TRIAL_DAYS} days`}>
        {trialEvenings(trial).map((date) => {
          const night = byDate.get(date);
          const done = trial.checks[date] === true;
          const future = date > lastNight;
          const Face = night ? FACES[night.quality - 1] : null;
          const state = future ? "still to come" : done ? "done" : "no sticker";
          const slept = night ? `, slept ${QUALITY_LABELS[night.quality - 1].toLowerCase()}` : "";
          return (
            <li
              key={date}
              aria-label={`${formatDate(date)}: ${state}${slept}`}
              className={cn(
                "flex flex-col items-center gap-1 rounded-2xl py-2",
                future ? "border border-dashed border-border" : "bg-surface-2",
              )}
            >
              <span className="text-[11px] text-muted-foreground tabular-nums">{Number(date.slice(8))}</span>
              {done ? (
                <CardBadge card={trial.card} className="size-7 rounded-full" />
              ) : (
                <span className="size-7 rounded-full border-2 border-dashed border-muted-foreground/30" />
              )}
              {Face ? <Face className="size-3.5 text-muted-foreground" aria-hidden="true" /> : <span className="size-3.5" />}
            </li>
          );
        })}
      </ol>
      <figcaption className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <CardBadge card={trial.card} className="size-4 rounded-full [&>svg]:size-2.5" /> done
        </span>
        <span className="flex items-center gap-1.5">
          <Smile className="size-3.5" aria-hidden="true" /> how you slept
        </span>
      </figcaption>
    </figure>
  );
}
