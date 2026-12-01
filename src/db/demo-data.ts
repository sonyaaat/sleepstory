// Made-up demo data (PRIV-01, DEMO-09, DEMO-10). Pure functions: no database access.
// The same anchor date always produces the same data, so tests and demos are repeatable.

import type { IsiAnswers, Screening } from "@/core/questionnaires";
import type { Medication } from "@/core/medications";
import { TRIAL_DAYS, cardById, type CardId } from "@/core/habit-cards";
import type { HabitTrial } from "@/core/habit-trials";
import type { HabitKey, Night, SleepAid, WokeReason } from "@/core/schema";
import { NightSchema } from "@/core/schema";
import { nightMetrics, WATCH_MISMATCH_MIN } from "@/core/metrics";
import { addDays, formatClock, parseClock } from "@/core/time";

export interface DemoPatient {
  isMain: boolean;
  name: string;
  age: number;
  providerName: string;
  visitDate: string;
  consentAt: Date | null;
  usualDay: UsualDay;
  isiBaseline: IsiAnswers | null;
  isiPrevisit: IsiAnswers | null;
  screening: Screening | null;
  discuss: string | null;
  sharedAt: Date | null;
  watchConnected: boolean;
  /** Entered at registration in the real app (ONB-04); pre-filled for the demo. */
  medications: Medication[];
  nights: Night[];
  /** Habit cards tried (HAB-08). */
  trials: HabitTrial[];
}

export interface UsualDay {
  inBed: string;
  lightsOut: string;
  finalWake: string;
  outOfBed: string;
  caffeine: string;
  alcohol: string;
  exercise: string;
  sleepAids: string;
  /** Morning reminder time (ONB-05). */
  reminderTime?: string;
  /** Other habits in the patient's own words (ONB-04). */
  otherHabits?: string[];
}

export const PROVIDER_NAME = "Dr. Alex Chen, NP"; // simulated provider

/** Small deterministic random generator (mulberry32). */
export function rng(seed: number) {
  let a = seed >>> 0;
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    next,
    int: (min: number, max: number) => Math.floor(next() * (max - min + 1)) + min,
    chance: (p: number) => next() < p,
    pick: <T,>(items: readonly T[]) => items[Math.floor(next() * items.length)],
  };
}

const round5 = (n: number) => Math.max(0, Math.round(n / 5) * 5);
const shift = (hhmm: string, min: number) => formatClock(parseClock(hhmm) + min);

const MAYA_NOTES: { text: string; quote: string }[] = [
  {
    text: "Midterm tomorrow so I was in bed with my laptop until late. Lay there for ages thinking about the exam.",
    quote: "Lay there for ages thinking about the exam.",
  },
  {
    text: "Had an energy drink at the library around 5. Felt wired until almost 2.",
    quote: "Felt wired until almost 2.",
  },
  {
    text: "Woke up at 4 and my mind just started going through everything I have to do this week.",
    quote: "my mind just started going through everything I have to do this week",
  },
  {
    text: "Better night. No coffee after lunch and I left my phone on the desk.",
    quote: "No coffee after lunch and I left my phone on the desk.",
  },
  {
    text: "My watch says I slept 7 hours but I was awake for a lot of that, just lying still.",
    quote: "I was awake for a lot of that, just lying still.",
  },
];

// Things Maya noted that don't fit a chip (HAB-09). Keyed by night index.
const MAYA_DAY_NOTES: Record<number, string> = {
  9: "Started a part-time job at the campus café, closing shift until 10:30.",
  23: "Had a cold, took cough syrup before bed.",
  38: "Fight with my roommate, kept replaying it in my head.",
  47: "Went home for the weekend, different bed.",
  52: "Closing shift at the café again.",
};

const MAYA_ZOPICLONE_NIGHTS = [1, 3, 5, 8, 9, 11, 12];

// Nights where Maya took an over-the-counter aid she started herself (not on her list).
const MAYA_NYTOL_NIGHTS = [41, 46, 50];

// Nights where Maya answered "I don't know" to one question. Keyed by night index.
const MAYA_UNKNOWN: Record<number, "inBed" | "wasoMin" | "awakenings"> = {
  13: "wasoMin",
  29: "inBed",
  44: "awakenings",
};

interface NightPlan {
  baseSol: number;
  baseWaso: number;
  prescriptionRate: number;
  melatoninRate: number;
  stressRate: number;
}

function planFor(weekIndex: number): NightPlan {
  // Weeks 0-1: on a short prescription course. Weeks 2-3: midterms. Weeks 4-7: slowly better.
  if (weekIndex < 2) return { baseSol: 45, baseWaso: 40, prescriptionRate: 0.45, melatoninRate: 0.15, stressRate: 0.3 };
  if (weekIndex < 4) return { baseSol: 60, baseWaso: 50, prescriptionRate: 0, melatoninRate: 0.4, stressRate: 0.65 };
  if (weekIndex < 6) return { baseSol: 35, baseWaso: 30, prescriptionRate: 0, melatoninRate: 0.35, stressRate: 0.3 };
  return { baseSol: 25, baseWaso: 20, prescriptionRate: 0, melatoninRate: 0.25, stressRate: 0.25 };
}

/**
 * Maya's 8 weeks (56 nights) ending with the night before `today`.
 * Includes missed nights, late entries, late caffeine linked to worse nights,
 * and a watch that overestimates sleep on bad nights.
 */
/** Nights before last night that Maya skipped in the current week. */
const MAYA_RECENT_MISS = 4;

export function mayaNights(today: string, seed = 21): Night[] {
  const r = rng(seed);
  const lastNight = addDays(today, -1);
  const first = addDays(lastNight, -55);
  const nights: Night[] = [];
  let noteIdx = 0;

  for (let i = 0; i < 56; i++) {
    const date = addDays(first, i);
    // Leave last night empty so the tester can log it; skip ~1 night a week.
    if (date === lastNight) continue;
    if (i > 2 && i < 54 && r.chance(0.12) && !MAYA_ZOPICLONE_NIGHTS.includes(i)) continue;

    const plan = planFor(Math.floor(i / 7));
    const habits: HabitKey[] = [];
    const caffeine = r.chance(0.3);
    if (caffeine) habits.push("caffeine_late");
    const stress = r.chance(plan.stressRate);
    if (stress) habits.push("stress");
    if (stress && r.chance(0.6)) habits.push("late_study");
    if (r.chance(0.35)) habits.push("screens_bed");
    if (r.chance(0.12)) habits.push("nap");
    if (r.chance(0.25)) habits.push("exercise");
    if (r.chance(0.08)) habits.push("alcohol");

    let sleepAid: SleepAid | null = null;
    if (r.chance(plan.prescriptionRate)) sleepAid = "prescription";
    else if (r.chance(plan.melatoninRate)) sleepAid = "melatonin";

    const late = habits.includes("late_study") ? r.int(30, 75) : 0;
    const inBed = shift("00:15", r.int(-30, 30) + late);
    const lightsOut = habits.includes("screens_bed") ? shift(inBed, r.int(10, 40)) : shift(inBed, r.int(0, 10));

    let sol = plan.baseSol + r.int(-15, 20);
    let waso = plan.baseWaso + r.int(-15, 20);
    if (caffeine) sol += r.int(60, 80);
    if (stress) waso += r.int(5, 25);
    // Zopiclone course: 3 nights in week 1, 4 in week 2 (above her "up to 3 a week" plan), then stopped.
    if (MAYA_ZOPICLONE_NIGHTS.includes(i)) sleepAid = "prescription";
    else if (sleepAid === "prescription") sleepAid = null;
    if (sleepAid === "prescription") sol -= 15;
    // Which of her medicines that was (MED-02). Late in the period she tries Nytol on her own.
    let medicines: string[] = sleepAid === "prescription" ? ["Zopiclone"] : sleepAid === "melatonin" ? ["Melatonin"] : [];
    if (MAYA_NYTOL_NIGHTS.includes(i)) {
      sleepAid = "otc";
      medicines = ["Nytol"];
    }
    if (habits.includes("exercise")) sol -= 5;
    sol = Math.max(5, round5(sol));
    waso = round5(waso);
    const awakenings = waso === 0 ? 0 : waso < 25 ? 1 : waso < 50 ? 2 : 3;

    const finalWake = shift("08:00", r.int(-30, 25));
    const outOfBed = shift(finalWake, r.int(0, 25));

    const base = {
      date,
      mode: "full" as const,
      inBed,
      lightsOut,
      solMin: sol,
      awakenings,
      wasoMin: waso,
      finalWake,
      outOfBed,
      quality: 3,
      habits,
      sleepAid,
      medicines,
    };
    const metrics = nightMetrics(base);
    const m = { sePct: metrics.sePct!, tstMin: metrics.tstMin! }; // generated nights are complete
    const quality = m.sePct < 70 ? 1 : m.sePct < 80 ? 2 : m.sePct < 88 ? 3 : 4;

    // Watch counts lying still as sleep: big overestimate on bad nights.
    const watchOver = m.sePct < 80 ? r.int(55, 105) : r.int(0, 30);
    const watchTstMin = r.chance(0.08) ? null : m.tstMin + watchOver;
    const mismatch = watchTstMin != null && Math.abs(watchTstMin - m.tstMin) >= WATCH_MISMATCH_MIN;
    const watchAnswer = mismatch ? r.pick(["lying_awake", "lying_awake", "lying_awake", "not_sure", "took_off"] as const) : null;

    const wokeReasons: WokeReason[] = [];
    if (awakenings) {
      wokeReasons.push(r.pick(["worry", "worry", "worry", "noise", "bathroom", "roommate", "phone", "not_sure"] as const));
      if (awakenings > 1 && r.chance(0.3)) wokeReasons.push(r.pick(["bathroom", "noise", "hot_cold"] as const));
    }

    let note: string | null = null;
    let quote: string | null = null;
    if (i % 11 === 5 && noteIdx < MAYA_NOTES.length) {
      ({ text: note, quote } = MAYA_NOTES[noteIdx++]);
    }

    // A few honest "I don't know" answers, like real diaries have (CHK-16).
    const unknown = MAYA_UNKNOWN[i];

    nights.push(
      NightSchema.parse({
        ...base,
        ...(unknown ? { [unknown]: null } : {}),
        quality,
        wokeReasons: [...new Set(wokeReasons)],
        note,
        quote,
        dayNote: MAYA_DAY_NOTES[i] ?? null,
        lateEntry: i > 3 && r.chance(0.08),
        watchTstMin,
        watchAnswer,
      }),
    );
  }
  // One missed morning in the last week, so the home screen shows a gap the streak forgives.
  const missed = addDays(lastNight, -MAYA_RECENT_MISS);
  return nights.filter((n) => n.date !== missed);
}

// Maya's habit cards (HAB-08), in days before today: Caffeine Cutoff in weeks 5-6, kept, and Block Blue Light
// since 5 evenings ago, so a tester sees a finished card and one in progress. Both cards avoid a habit with a
// diary chip, so the ticks come from her own nights and always agree with them.
const MAYA_KEPT_CARD_START = -28;
const MAYA_OPEN_CARD_START = -5;

function trialFromDiary(card: CardId, startDate: string, last: string, nights: Night[], rest: Partial<HabitTrial>): HabitTrial {
  const c = cardById(card);
  const link = c.link;
  const checks: Record<string, boolean> = {};
  if (link?.kind === "avoid") {
    for (const n of nights) if (n.date >= startDate && n.date <= last) checks[n.date] = !n.habits.includes(link.habit);
  }
  return { id: `${card}:${startDate}`, card, startDate, plan: c.plan, source: "self", checks, outcome: null, endedOn: null, hard: null, ...rest };
}

export function mayaTrials(today: string, nights: Night[]): HabitTrial[] {
  const kept = addDays(today, MAYA_KEPT_CARD_START);
  const open = addDays(today, MAYA_OPEN_CARD_START);
  return [
    // Suggested by her diary (late caffeine came before worse nights); she found it easy and kept it.
    trialFromDiary("caffeine-cutoff", kept, addDays(kept, TRIAL_DAYS - 1), nights, {
      source: "diary",
      outcome: "kept",
      endedOn: addDays(kept, TRIAL_DAYS),
      hard: 1,
    }),
    trialFromDiary("block-blue-light", open, addDays(today, -1), nights, {}),
  ];
}

/** A lighter, generic dataset for the extra students in the provider list. */
function lightNights(today: string, seed: number, count: number, baseSol: number, baseWaso: number): Night[] {
  const r = rng(seed);
  const out: Night[] = [];
  for (let i = count; i >= 2; i--) {
    if (r.chance(0.2)) continue;
    const inBed = shift("23:45", r.int(-40, 40));
    const sol = round5(baseSol + r.int(-10, 15));
    const waso = round5(baseWaso + r.int(-10, 15));
    out.push(
      NightSchema.parse({
        date: addDays(today, -i),
        inBed,
        lightsOut: shift(inBed, r.int(0, 15)),
        solMin: Math.max(5, sol),
        awakenings: waso === 0 ? 0 : waso < 30 ? 1 : 2,
        wasoMin: waso,
        finalWake: shift("07:30", r.int(-20, 30)),
        outOfBed: shift("07:45", r.int(-10, 30)),
        quality: r.int(2, 4),
        habits: r.chance(0.3) ? ["stress"] : [],
      }),
    );
  }
  return out;
}

export const MAYA_USUAL_DAY: UsualDay = {
  inBed: "00:15",
  lightsOut: "00:30",
  finalWake: "08:00",
  outOfBed: "08:15",
  caffeine: "Sometimes after 2 pm",
  alcohol: "Weekends only",
  exercise: "1–2 times a week",
  sleepAids: "Melatonin sometimes",
  reminderTime: "07:30",
  otherHabits: ["Studies in bed", "Phone before sleep"],
};

export function mayaPatient(today: string): DemoPatient {
  const nights = mayaNights(today);
  return {
    isMain: true,
    name: "Maya Thompson",
    age: 21,
    providerName: PROVIDER_NAME,
    visitDate: addDays(today, 4),
    consentAt: new Date(`${addDays(today, -57)}T09:00:00Z`),
    usualDay: MAYA_USUAL_DAY,
    isiBaseline: [3, 3, 2, 3, 3, 3, 3], // 20: moderate
    isiPrevisit: [2, 2, 1, 2, 2, 3, 2], // 14: subthreshold
    screening: { snoringOrApnea: false, restlessLegs: false, drowsyDriving: false, phq2: [2, 1] }, // PHQ-2 = 3
    discuss:
      "Whether I should keep taking melatonin, and what I can do about lying awake before exams.",
    sharedAt: new Date(`${addDays(today, -1)}T09:30:00Z`),
    watchConnected: true,
    medications: [
      // Short prescription course from her provider; she stopped after the first weeks.
      { name: "Zopiclone", kind: "prescription", startedBy: "provider", plan: { type: "as_needed", maxPerWeek: 3 } },
      { name: "Melatonin", kind: "melatonin", startedBy: "self", plan: null },
    ],
    nights,
    trials: mayaTrials(today, nights),
  };
}

export function extraPatients(today: string): DemoPatient[] {
  const usual: UsualDay = {
    inBed: "23:45",
    lightsOut: "00:00",
    finalWake: "07:30",
    outOfBed: "07:45",
    caffeine: "1 coffee in the morning",
    alcohol: "None",
    exercise: "3 times a week",
    sleepAids: "None",
  };
  return [
    {
      isMain: false,
      name: "Jordan Lee",
      age: 19,
      providerName: PROVIDER_NAME,
      visitDate: addDays(today, 2),
      consentAt: new Date(`${addDays(today, -22)}T09:00:00Z`),
      usualDay: usual,
      isiBaseline: [2, 2, 1, 2, 2, 2, 2],
      isiPrevisit: [2, 1, 1, 2, 1, 2, 1],
      screening: { snoringOrApnea: true, restlessLegs: false, drowsyDriving: false, phq2: [0, 1] },
      discuss: "My roommate says I snore a lot. Is that related?",
      sharedAt: new Date(`${addDays(today, -1)}T08:00:00Z`),
      watchConnected: false,
      medications: [],
      nights: lightNights(today, 7, 21, 30, 25),
      trials: [],
    },
  ];
}

