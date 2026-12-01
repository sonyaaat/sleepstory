// Trying a habit card (HAB-08). One card at a time, for 14 evenings. The morning check-in records whether
// the card was done the day before; this file says where a trial stands and compares sleep on the nights
// it was done with all logged nights in the 2 weeks before it started.
// Pure: no database, no AI. Associations only, never causes (principle 7), and never a score (principle 4).

import { z } from "zod";
import { CARD_IDS, HABIT_CARDS, TRIAL_DAYS, cardById, type CardId, type HabitCard } from "./habit-cards";
import { MIN_NIGHTS_EACH_SIDE, linkedToBadNights } from "./habits";
import { inRange, median, nightMetrics } from "./metrics";
import { HABITS, type HabitKey, type Night } from "./schema";
import { addDays, daysBetween, formatDuration, nightMinutes } from "./time";

/** The comparison period: the 2 weeks before the card started. */
export const BASELINE_DAYS = 14;
/** Smaller differences count as "about the same" (the Saved screen uses the same 10 minutes). */
export const MIN_CHANGE_MIN = 10;
/** Waking within this many minutes of the usual time counts as done for Consistent Wake-Up. */
export const WAKE_WINDOW_MIN = 30;
/** Suggestions look at the same 8 weeks as the Snapshot. */
const DIARY_WINDOW_DAYS = 56;

export const TrialOutcomeSchema = z.enum(["kept", "not_kept", "stopped"]);
export type TrialOutcome = z.infer<typeof TrialOutcomeSchema>;

export const HabitTrialSchema = z.object({
  id: z.string(),
  card: z.enum(CARD_IDS),
  /** The first evening of the trial (YYYY-MM-DD): the day the patient started it. */
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  /** The patient's plan, "After ___, I'll ___". */
  plan: z.string().max(200).nullable(),
  /** "diary": started from a suggestion based on the patient's own diary. */
  source: z.enum(["self", "diary"]),
  /** Evening date -> whether the card was done, as answered in the next morning's check-in. */
  checks: z.record(z.string(), z.boolean()),
  outcome: TrialOutcomeSchema.nullable(),
  /** The day the patient stopped the card or decided whether to keep it. */
  endedOn: z.string().nullable(),
  /** How hard it was: 1 easy, 2 okay, 3 hard (the paper card's difficulty scale, shortened). */
  hard: z.union([z.literal(1), z.literal(2), z.literal(3)]).nullable(),
});
export type HabitTrial = z.infer<typeof HabitTrialSchema>;

export type TrialStatus = "active" | "review" | TrialOutcome;

export const lastEvening = (t: Pick<HabitTrial, "startDate">) => addDays(t.startDate, TRIAL_DAYS - 1);

/** The trial's evenings, oldest first. */
export function trialEvenings(t: Pick<HabitTrial, "startDate">): string[] {
  return Array.from({ length: TRIAL_DAYS }, (_, i) => addDays(t.startDate, i));
}

/** Day of the trial on the morning of `today`: 0 on the day it starts, 14 on the morning after its last evening. */
export function trialDay(t: Pick<HabitTrial, "startDate">, today: string): number {
  return Math.min(TRIAL_DAYS, Math.max(0, daysBetween(t.startDate, today)));
}

/**
 * Where a trial stands on the morning of `today`. After its 14th evening (once that night is logged, or from
 * the morning after), the patient looks back and decides whether to keep the habit.
 */
export function trialStatus(t: HabitTrial, today: string, lastNightLogged: boolean): TrialStatus {
  if (t.outcome) return t.outcome;
  const d = daysBetween(t.startDate, today);
  return d > TRIAL_DAYS || (d === TRIAL_DAYS && lastNightLogged) ? "review" : "active";
}

/** The card still open (being tried, or waiting to be looked back on). There is at most one. */
export function openTrial(trials: HabitTrial[]): HabitTrial | null {
  return trials.find((t) => t.outcome == null) ?? null;
}

/** True when the night of `evening` is one of the trial's evenings, so the morning check-in asks about the card. */
export function asksAbout(t: HabitTrial, evening: string): boolean {
  return t.outcome == null && evening >= t.startDate && evening <= lastEvening(t);
}

/** Evenings the card was done, up to the day it ended. */
export function doneCount(t: HabitTrial): number {
  const end = t.outcome && t.endedOn ? addDays(t.endedOn, -1) : lastEvening(t);
  return Object.entries(t.checks).filter(([d, done]) => done && d >= t.startDate && d <= end && d <= lastEvening(t)).length;
}

// ---- The morning check-in row ----

export interface CardAnswerInput {
  /** The "Anything different yesterday?" chips as they are now. */
  habits: HabitKey[];
  /** This morning's wake up time, if known. */
  finalWake: string | null;
  usualWake: string;
  /** The patient's own tap: true = done, false = not this time, null = not answered. */
  choice: boolean | null;
}

/**
 * Whether the card was done, from the patient's tap and what the check-in already says.
 * A linked chip always wins, so the card row and the chips never disagree. null = not answered.
 */
export function cardAnswer(card: HabitCard, a: CardAnswerInput): boolean | null {
  const link = card.link;
  if (link?.kind === "avoid") return a.habits.includes(link.habit) ? false : a.choice === null ? null : true;
  if (link?.kind === "do") return a.habits.includes(link.habit) ? true : a.choice === null ? null : false;
  if (link?.kind === "wake" && a.choice === null && a.finalWake) {
    return Math.abs(nightMinutes(a.finalWake) - nightMinutes(a.usualWake)) <= WAKE_WINDOW_MIN;
  }
  return a.choice;
}

/** The chips after the patient answers the card row (null = cleared), so the two always agree. */
export function habitsAfterAnswer(card: HabitCard, habits: HabitKey[], done: boolean | null): HabitKey[] {
  const link = card.link;
  if (!link || link.kind === "wake") return habits;
  // Should the linked chip be ticked? Clearing the answer clears the chip too.
  const ticked = done === null ? false : link.kind === "avoid" ? !done : done;
  const has = habits.includes(link.habit);
  if (ticked && !has) return [...habits, link.habit];
  if (!ticked && has) return habits.filter((h) => h !== link.habit);
  return habits;
}

// ---- Did it help? ----

export interface SleepSummary {
  nights: number;
  solMed: number | null;
  wasoMed: number | null;
  tstMed: number | null;
}

export interface TrialChange {
  key: "sol" | "waso" | "tst";
  label: string;
  before: number;
  during: number;
  /** null = about the same (under 10 minutes apart). */
  better: boolean | null;
}

export type TrialVerdict = "early" | "better" | "worse" | "mixed" | "same";

export interface TrialResult {
  /** Day of the trial (0-14); for a stopped card, the day it was stopped. */
  day: number;
  /** Evenings the card was done. */
  done: number;
  before: SleepSummary;
  during: SleepSummary;
  changes: TrialChange[];
  verdict: TrialVerdict;
}

const nums = (xs: (number | null)[]) => xs.filter((x): x is number => x != null);

function summary(nights: Night[]): SleepSummary {
  return {
    nights: nights.length,
    solMed: median(nums(nights.map((n) => n.solMin))),
    wasoMed: median(nums(nights.map((n) => n.wasoMin))),
    tstMed: median(nums(nights.map((n) => nightMetrics(n).tstMin))),
  };
}

const MEASURES: { key: TrialChange["key"]; label: string; get: (s: SleepSummary) => number | null; lowerIsBetter: boolean }[] = [
  { key: "sol", label: "Time to fall asleep", get: (s) => s.solMed, lowerIsBetter: true },
  { key: "waso", label: "Awake in the night", get: (s) => s.wasoMed, lowerIsBetter: true },
  { key: "tst", label: "Total sleep", get: (s) => s.tstMed, lowerIsBetter: false },
];

/**
 * Sleep on the nights the card was done, against all logged nights in the 2 weeks before it started.
 * Compared only with at least 5 nights on each side (as for habit links), and shown as "linked, not proof".
 */
export function trialResult(t: HabitTrial, nights: Night[], today: string): TrialResult {
  const day = t.outcome === "stopped" && t.endedOn ? trialDay(t, t.endedOn) : trialDay(t, today);
  const before = summary(inRange(nights, addDays(t.startDate, -BASELINE_DAYS), addDays(t.startDate, -1)));
  const during = summary(inRange(nights, t.startDate, lastEvening(t)).filter((n) => t.checks[n.date] === true));
  const enough = before.nights >= MIN_NIGHTS_EACH_SIDE && during.nights >= MIN_NIGHTS_EACH_SIDE;
  const changes: TrialChange[] = [];
  if (enough) {
    for (const m of MEASURES) {
      const b = m.get(before);
      const d = m.get(during);
      if (b == null || d == null) continue;
      const diff = d - b;
      const better = Math.abs(diff) < MIN_CHANGE_MIN ? null : m.lowerIsBetter ? diff < 0 : diff > 0;
      changes.push({ key: m.key, label: m.label, before: b, during: d, better });
    }
  }
  const up = changes.some((c) => c.better === true);
  const down = changes.some((c) => c.better === false);
  const verdict: TrialVerdict = !enough || changes.length === 0 ? "early" : up && down ? "mixed" : up ? "better" : down ? "worse" : "same";
  return { day, done: doneCount(t), before, during, changes, verdict };
}

/** The result in a few words: "fell asleep 18 min faster, 1 h 11 more sleep", or why there is none yet. */
export function resultPhrase(r: TrialResult): string {
  if (r.verdict === "early") return "too few nights to compare yet";
  if (r.verdict === "same") return "no clear change";
  return r.changes
    .filter((c) => c.better !== null)
    .map(changePhrase)
    .join(", ");
}

/** "fell asleep 25 min faster", for the cards the patient tried and the Snapshot line. */
export function changePhrase(c: TrialChange): string {
  const d = formatDuration(Math.abs(c.during - c.before));
  if (c.key === "sol") return c.during < c.before ? `fell asleep ${d} faster` : `took ${d} longer to fall asleep`;
  if (c.key === "waso") return c.during < c.before ? `${d} less awake in the night` : `${d} more awake in the night`;
  return c.during > c.before ? `${d} more sleep` : `${d} less sleep`;
}

// ---- Suggestions from the patient's own diary ----

export interface CardSuggestion {
  card: CardId;
  habit: HabitKey;
  /** The chip's label, e.g. "Late caffeine". */
  habitLabel: string;
  /** Nights with that habit in the comparison. */
  nights: number;
}

/**
 * Cards for habits the patient's own diary links to worse nights (the same rule as the Snapshot, over the last
 * 8 weeks), skipping cards already tried. Made by code from the patient's data, not by the AI, and the patient
 * chooses (principle 9).
 */
export function diarySuggestions(nights: Night[], trials: HabitTrial[], today: string, limit = 2): CardSuggestion[] {
  const list = inRange(nights, addDays(today, -DIARY_WINDOW_DAYS), addDays(today, -1));
  const tried = new Set(trials.map((t) => t.card));
  const out: CardSuggestion[] = [];
  for (const l of linkedToBadNights(list, HABITS.length)) {
    const card = HABIT_CARDS.find((c) => c.suggestFor.includes(l.habit) && !tried.has(c.id) && !out.some((o) => o.card === c.id));
    if (card) out.push({ card: card.id, habit: l.habit, habitLabel: l.label, nights: l.nightsWith });
    if (out.length >= limit) break;
  }
  return out;
}

// ---- One line per card on the Snapshot ----

export interface CardLine {
  card: CardId;
  title: string;
  startDate: string;
  endDate: string;
  status: TrialStatus;
  result: TrialResult;
}

/** Cards tried during the Snapshot period (from `from` up to last night), oldest first. */
export function cardLines(trials: HabitTrial[], nights: Night[], today: string, from: string): CardLine[] {
  const lastNightLogged = nights.some((n) => n.date === addDays(today, -1));
  return trials
    .filter((t) => lastEvening(t) >= from && t.startDate < today)
    .sort((a, b) => a.startDate.localeCompare(b.startDate))
    .map((t) => ({
      card: t.card,
      title: cardById(t.card).title,
      startDate: t.startDate,
      endDate: t.outcome === "stopped" && t.endedOn ? addDays(t.endedOn, -1) : lastEvening(t),
      status: trialStatus(t, today, lastNightLogged),
      result: trialResult(t, nights, today),
    }));
}
