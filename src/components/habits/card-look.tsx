// How each habit card looks in the app: an icon and one of the check-in's own tones (no new colours).
// The card's name is always shown next to it, so colour is never the only cue (colour-blind testers).

import { AlarmClock, AudioLines, Coffee, Dumbbell, Laptop, NotebookPen, Sandwich, Smartphone, Sun, Utensils, type LucideIcon } from "lucide-react";
import type { CardId } from "@/core/habit-cards";
import { IconBadge, type Tone } from "@/components/tone";

export const CARD_LOOK: Record<CardId, { icon: LucideIcon; tone: Tone }> = {
  "caffeine-cutoff": { icon: Coffee, tone: "day" },
  "eat-early": { icon: Utensils, tone: "day" },
  "sunlight-start": { icon: Sun, tone: "mood" },
  "prep-tonight": { icon: Sandwich, tone: "mood" },
  "work-wind-down": { icon: Laptop, tone: "night" },
  "find-your-noise": { icon: AudioLines, tone: "night" },
  "block-blue-light": { icon: Smartphone, tone: "provider" },
  "exercise-regularly": { icon: Dumbbell, tone: "wake" },
  "consistent-wake-up": { icon: AlarmClock, tone: "bed" },
  "mindful-planning": { icon: NotebookPen, tone: "asleep" },
};

/** The card's icon in its tone. Also the "sticker" on the card's calendar. */
export function CardBadge({ card, className }: { card: CardId; className?: string }) {
  const look = CARD_LOOK[card];
  return <IconBadge icon={look.icon} tone={look.tone} className={className} />;
}
