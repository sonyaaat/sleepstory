"use client";

// The buttons on the habit card screens (HAB-08): start a card with a plan, stop it, or decide after 14 days.

import { useState, useTransition } from "react";
import { Check, Loader2, Play, X } from "lucide-react";
import { toast } from "sonner";
import { BottomBar } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { finishHabitCard, startHabitCard, stopHabitCard } from "@/app/actions";
import { TRIAL_DAYS, type CardId } from "@/core/habit-cards";

const CHIP = "h-10 rounded-full! border-2! px-3.5 text-sm font-semibold";

/** "After ___, I'll ___": the card's own tip as a starting plan the patient can change (Tiny Habits). */
export function StartCardForm({ card, plan, source }: { card: CardId; plan: string; source: "self" | "diary" }) {
  const [text, setText] = useState(plan);
  const [pending, start] = useTransition();
  return (
    <>
      <div className="mt-6">
        <Label htmlFor="plan" className="font-semibold">
          Your plan
        </Label>
        <Input
          id="plan"
          value={text}
          maxLength={200}
          onChange={(e) => setText(e.target.value)}
          className="mt-2 h-12 rounded-2xl border-0 bg-surface-2 text-base focus-visible:ring-2 focus-visible:ring-brand dark:bg-surface-2"
        />
        <p className="mt-2 text-sm text-muted-foreground">Tie it to something you already do.</p>
      </div>
      <BottomBar className="mt-6">
        <Button
          variant="brand"
          size="xl"
          disabled={pending}
          onClick={() =>
            start(async () => {
              const r = await startHabitCard({ card, plan: text.trim(), source });
              if (r && !r.ok) toast.error(r.error);
            })
          }
        >
          {pending ? <Loader2 className="animate-spin" /> : <Play />} Start {TRIAL_DAYS} days
        </Button>
      </BottomBar>
    </>
  );
}

/** Stopping early is fine: the card stays in the history. Asks once, so it isn't tapped by mistake. */
export function StopCardButton() {
  const [asking, setAsking] = useState(false);
  const [pending, start] = useTransition();
  if (!asking) {
    return (
      <Button variant="ghost" size="sm" className="text-muted-foreground" onClick={() => setAsking(true)}>
        <X /> Stop this card
      </Button>
    );
  }
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-sm">Stop now?</span>
      <Button variant="outline" size="sm" disabled={pending} onClick={() => start(() => stopHabitCard())}>
        Yes, stop
      </Button>
      <Button variant="ghost" size="sm" onClick={() => setAsking(false)}>
        Keep going
      </Button>
    </div>
  );
}

/** After 14 days: how hard it was (the paper card's scale, shortened) and whether to keep the habit. */
export function FinishCardForm() {
  const [hard, setHard] = useState("");
  const [pending, start] = useTransition();
  const finish = (keep: boolean) =>
    start(() => finishHabitCard({ keep, hard: hard ? (Number(hard) as 1 | 2 | 3) : null }));
  return (
    <div className="mt-5 border-t border-border/60 pt-4">
      <p className="font-semibold">How hard was it?</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <ToggleGroup type="single" variant="outline" className="contents" value={hard} onValueChange={setHard}>
          {[
            ["1", "Easy"],
            ["2", "Okay"],
            ["3", "Hard"],
          ].map(([value, label]) => (
            <ToggleGroupItem key={value} value={value} className={CHIP}>
              {label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>
      <div className="mt-5 grid grid-cols-2 gap-2">
        <Button variant="brand" className="h-12 rounded-full text-base" disabled={pending} onClick={() => finish(true)}>
          <Check /> Keep it
        </Button>
        <Button variant="outline" className="h-12 rounded-full text-base" disabled={pending} onClick={() => finish(false)}>
          Try another
        </Button>
      </div>
    </div>
  );
}
