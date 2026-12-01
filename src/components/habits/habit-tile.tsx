// The habit card on the patient home screen (HAB-08): the card being tried and its day, or a way in.

import Link from "next/link";
import { ChevronRight, Layers } from "lucide-react";
import { CardBadge } from "@/components/habits/card-look";
import { IconBadge } from "@/components/tone";
import { TRIAL_DAYS, cardById } from "@/core/habit-cards";
import { doneCount, trialDay, type HabitTrial, type TrialStatus } from "@/core/habit-trials";

export function HabitTile({ trial, status, today }: { trial: HabitTrial | null; status: TrialStatus | null; today: string }) {
  const day = trial ? trialDay(trial, today) : 0;
  const stickers = trial ? doneCount(trial) : 0;
  const line = !trial
    ? `Try one small change for ${TRIAL_DAYS} days`
    : status === "review"
      ? `${TRIAL_DAYS} days done. See how it went`
      : day === 0
        ? "Starts tonight"
        : `Day ${day} of ${TRIAL_DAYS} · ${stickers} sticker${stickers === 1 ? "" : "s"}`;
  return (
    <Link
      href="/patient/habits"
      className="flex items-center gap-3 rounded-3xl bg-card p-4 text-card-foreground ring-1 ring-border/60 transition-colors hover:bg-surface-2 focus-visible:ring-2 focus-visible:ring-brand focus-visible:outline-none"
    >
      {trial ? (
        <CardBadge card={trial.card} className="size-11 rounded-2xl [&>svg]:size-5" />
      ) : (
        <IconBadge icon={Layers} tone="day" className="size-11 rounded-2xl [&>svg]:size-5" />
      )}
      <span className="min-w-0 flex-1">
        <span className="block font-semibold">{trial ? cardById(trial.card).title : "Habit cards"}</span>
        <span className="block text-sm text-muted-foreground">{line}</span>
      </span>
      <ChevronRight className="size-5 shrink-0 text-muted-foreground" />
    </Link>
  );
}
