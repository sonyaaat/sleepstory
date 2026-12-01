import { describe, expect, it } from "vitest";
import { CARD_IDS, HABIT_CARDS, cardById } from "@/core/habit-cards";
import {
  asksAbout,
  cardAnswer,
  cardLines,
  changePhrase,
  diarySuggestions,
  doneCount,
  habitsAfterAnswer,
  openTrial,
  trialDay,
  trialResult,
  trialStatus,
  type HabitTrial,
} from "@/core/habit-trials";
import { addDays } from "@/core/time";
import { night } from "../helpers";

const trial = (overrides: Partial<HabitTrial> = {}): HabitTrial => ({
  id: "t1",
  card: "caffeine-cutoff",
  startDate: "2026-11-01",
  plan: null,
  source: "self",
  checks: {},
  outcome: null,
  endedOn: null,
  hard: null,
  ...overrides,
});

/** `count` nights from `start`, all with the same time to fall asleep. */
const nights = (start: string, count: number, solMin: number) =>
  Array.from({ length: count }, (_, i) => night({ date: addDays(start, i), solMin }));

const caffeine = cardById("caffeine-cutoff");

describe("the card deck", () => {
  it("has the 10 cards of the paper deck, each with a plan in the After ___, I'll ___ form", () => {
    expect(HABIT_CARDS.map((c) => c.id)).toEqual([...CARD_IDS]);
    for (const c of HABIT_CARDS) expect(c.plan).toMatch(/^(After|Before) .+, I'll .+/);
  });
});

describe("where a trial stands", () => {
  const t = trial();
  it("counts days from the evening it starts", () => {
    expect(trialDay(t, "2026-11-01")).toBe(0);
    expect(trialDay(t, "2026-11-06")).toBe(5);
    expect(trialDay(t, "2026-12-01")).toBe(14);
  });
  it("is active for 14 evenings, then waits for the patient to look back", () => {
    expect(trialStatus(t, "2026-11-06", false)).toBe("active");
    expect(trialStatus(t, "2026-11-15", false)).toBe("active"); // morning after the 14th evening, not logged yet
    expect(trialStatus(t, "2026-11-15", true)).toBe("review");
    expect(trialStatus(t, "2026-11-16", false)).toBe("review");
    expect(trialStatus(trial({ outcome: "kept" }), "2026-11-16", false)).toBe("kept");
  });
  it("asks about the card only for its own evenings, one card at a time", () => {
    expect(asksAbout(t, "2026-10-31")).toBe(false);
    expect(asksAbout(t, "2026-11-01")).toBe(true);
    expect(asksAbout(t, "2026-11-14")).toBe(true);
    expect(asksAbout(t, "2026-11-15")).toBe(false);
    expect(openTrial([trial({ id: "old", outcome: "stopped" }), t])?.id).toBe("t1");
  });
  it("counts done evenings only up to the day a card was stopped", () => {
    const checks = { "2026-11-01": true, "2026-11-02": false, "2026-11-03": true, "2026-11-04": true };
    expect(doneCount(trial({ checks }))).toBe(3);
    expect(doneCount(trial({ checks, outcome: "stopped", endedOn: "2026-11-04" }))).toBe(2);
  });
});

describe("the check-in row", () => {
  const base = { habits: [], finalWake: null, usualWake: "08:00", choice: null };
  it("for a card that avoids a habit, a ticked chip means not done", () => {
    expect(cardAnswer(caffeine, { ...base, habits: ["caffeine_late"] })).toBe(false);
    expect(cardAnswer(caffeine, base)).toBeNull(); // not answered: never assumed done
    expect(cardAnswer(caffeine, { ...base, choice: true })).toBe(true);
  });
  it("keeps the card row and the chips in agreement", () => {
    expect(habitsAfterAnswer(caffeine, ["stress"], false)).toEqual(["stress", "caffeine_late"]);
    expect(habitsAfterAnswer(caffeine, ["caffeine_late"], true)).toEqual([]);
    expect(habitsAfterAnswer(caffeine, ["caffeine_late"], null)).toEqual([]);
    const exercise = cardById("exercise-regularly");
    expect(habitsAfterAnswer(exercise, [], true)).toEqual(["exercise"]);
    expect(cardAnswer(exercise, { ...base, habits: ["exercise"] })).toBe(true);
    expect(habitsAfterAnswer(cardById("mindful-planning"), ["stress"], true)).toEqual(["stress"]);
  });
  it("answers the wake up card from the wake up time, unless the patient taps", () => {
    const wake = cardById("consistent-wake-up");
    expect(cardAnswer(wake, { ...base, finalWake: "08:20" })).toBe(true);
    expect(cardAnswer(wake, { ...base, finalWake: "09:00" })).toBe(false);
    expect(cardAnswer(wake, { ...base, finalWake: "09:00", choice: true })).toBe(true);
    expect(cardAnswer(wake, base)).toBeNull();
  });
});

describe("did it help?", () => {
  const start = "2026-11-01";
  const done = (days: number) => Object.fromEntries(Array.from({ length: days }, (_, i) => [addDays(start, i), true]));
  const before = nights(addDays(start, -14), 14, 60);

  it("is too early to tell with fewer than 5 done nights", () => {
    const t = trial({ checks: done(4) });
    const r = trialResult(t, [...before, ...nights(start, 4, 20)], "2026-11-05");
    expect(r.verdict).toBe("early");
    expect(r.done).toBe(4);
    expect(r.changes).toEqual([]);
  });
  it("compares the nights it was done with the 2 weeks before", () => {
    const t = trial({ checks: done(10) });
    const r = trialResult(t, [...before, ...nights(start, 10, 20)], "2026-11-15");
    expect(r.verdict).toBe("better");
    expect(r.before.nights).toBe(14);
    expect(r.during.nights).toBe(10);
    const sol = r.changes.find((c) => c.key === "sol")!;
    expect(sol).toMatchObject({ before: 60, during: 20, better: true });
    expect(changePhrase(sol)).toBe("fell asleep 40 min faster");
  });
  it("leaves out nights the card wasn't done, and calls small differences the same", () => {
    const checks = { ...done(6), [addDays(start, 6)]: false };
    const t = trial({ checks });
    const during = [...nights(start, 6, 55), night({ date: addDays(start, 6), solMin: 200 })];
    const r = trialResult(t, [...before, ...during], "2026-11-15");
    expect(r.during.nights).toBe(6);
    expect(r.verdict).toBe("same");
  });
});

describe("suggestions from the diary", () => {
  const late = (i: number) => night({ date: addDays("2026-10-01", i), solMin: 90, habits: ["caffeine_late"] });
  const calm = (i: number) => night({ date: addDays("2026-10-01", i), solMin: 20 });
  const diary = [...Array.from({ length: 6 }, (_, i) => late(i)), ...Array.from({ length: 10 }, (_, i) => calm(6 + i))];

  it("offers the card for a habit linked to worse nights", () => {
    const [s] = diarySuggestions(diary, [], "2026-10-20");
    expect(s).toMatchObject({ card: "caffeine-cutoff", habit: "caffeine_late", habitLabel: "Late caffeine", nights: 6 });
  });
  it("skips cards already tried", () => {
    expect(diarySuggestions(diary, [trial({ outcome: "kept" })], "2026-10-20")).toEqual([]);
  });
});

describe("Snapshot lines", () => {
  it("lists cards tried during the Snapshot period, with their result", () => {
    const t = trial({ startDate: "2026-11-01", checks: { "2026-11-01": true } });
    const lines = cardLines([t, trial({ id: "t0", startDate: "2026-09-01", outcome: "kept" })], [], "2026-11-06", "2026-10-01");
    expect(lines).toHaveLength(1);
    expect(lines[0]).toMatchObject({ card: "caffeine-cutoff", title: "Caffeine Cutoff", status: "active", endDate: "2026-11-14" });
    expect(lines[0].result).toMatchObject({ day: 5, done: 1, verdict: "early" });
  });
});
