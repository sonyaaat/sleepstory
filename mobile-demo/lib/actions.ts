// Browser version of src/app/actions.ts for the phone demo: the same functions, inputs and results,
// saving to the phone's copy of the data instead of the database. Keep it in step with the real file.

import { z } from "zod";
import { verifyQuote } from "@/adapters/llm/validate";
import { simulatedWatch } from "@/adapters/wearables";
import { dayStreak, forgivingStreak, weekMornings, type DayStreak } from "@/core/checkin";
import { CARD_IDS } from "@/core/habit-cards";
import { asksAbout, doneCount, openTrial, trialDay, trialStatus, type HabitTrial } from "@/core/habit-trials";
import { consistencyIssues, isWatchMismatch, median, nightMetrics } from "@/core/metrics";
import { DiaryEntrySchema, HABIT_KEYS, NightSchema, WOKE_REASON_KEYS } from "@/core/schema";
import { OnboardingSchema, type OnboardingInput } from "@/core/onboarding";
import { addDays, formatClock, parseClock } from "@/core/time";
import { PROVIDER_NAME, type UsualDay } from "@/db/demo-data";
import { navigate } from "./navigation";
import { mainPatient, requireSession } from "./queries";
import { SELF_PATIENT_ID } from "./seed";
import { createSession, currentSession, endSession, logEvent, resetSession } from "./session";
import { getState, setState, type StoredPatient } from "./store";

function updatePatient(id: string, change: (p: StoredPatient) => StoredPatient) {
  const s = getState();
  setState({ ...s, patients: s.patients.map((p) => (p.id === id ? change(p) : p)) });
}

const nightIdOf = (patientId: string, date: string) => `${patientId}:${date}`;

/** Changes the open habit card of the main patient (one at a time). */
function updateOpenTrial(patientId: string, change: (t: HabitTrial) => HabitTrial) {
  updatePatient(patientId, (p) => ({ ...p, trials: (p.trials ?? []).map((t) => (t.outcome == null ? change(t) : t)) }));
}

// ---- Start screen and tester bar (DEMO-01, DEMO-02, DEMO-04 to DEMO-06) ----

/** A new visitor gets their own copy of Maya's data and lands on her morning. */
export async function startAsMaya() {
  await createSession("maya");
  navigate("/patient", { replace: true });
}

/** A new visitor starts with an empty diary and signs up with their own answers (DEMO-02). */
export async function startAsMyself() {
  await createSession("self");
  navigate("/patient/onboarding", { replace: true });
}

/** Tester bar: back to the start screen, to choose between Maya and yourself again. */
export async function leaveDemo() {
  await endSession();
  navigate("/");
}

// ---- Onboarding (ONB-01 to ONB-05) ----
// Maya's answers are pre-filled, and edits really change her data. A tester who started as themselves
// has no patient yet: finishing onboarding creates it.

export async function saveOnboarding(input: OnboardingInput): Promise<{ ok: true } | { ok: false; error: string }> {
  const s = await requireSession();
  const parsed = OnboardingSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Some answers are missing." };
  const d = parsed.data;
  const main = await mainPatient(s.id);
  const profile = s.kind === "self" ? d.profile : undefined; // Maya stays Maya
  if (!main && !profile) return { ok: false, error: "No patient in this demo session." };

  const offset = (t: string, min: number) => formatClock(parseClock(t) + min);
  const usualDay: UsualDay = {
    ...(main?.patient.usualDay ?? { sleepAids: "" }),
    inBed: d.usual.inBed,
    lightsOut: offset(d.usual.inBed, 15),
    finalWake: offset(d.usual.outOfBed, -15),
    outOfBed: d.usual.outOfBed,
    caffeine: d.usual.caffeine,
    alcohol: d.usual.alcohol,
    exercise: d.usual.exercise,
    otherHabits: d.usual.other,
    reminderTime: d.reminderTime,
  };
  const answers = {
    ...profile,
    consentAt: new Date().toISOString(),
    visitDate: d.visitDate,
    watchConnected: d.watchConnected,
    usualDay,
    medications: d.medications,
    isiBaseline: d.isi,
    screening: d.screening,
  };
  if (main) updatePatient(main.patient.id, (p) => ({ ...p, ...answers }));
  else if (profile) {
    const state = getState();
    const patient: StoredPatient = {
      ...answers,
      ...profile,
      id: SELF_PATIENT_ID,
      isMain: true,
      providerName: PROVIDER_NAME,
      isiPrevisit: null,
      discuss: null,
      sharedAt: null,
      nights: [],
      trials: [],
    };
    setState({ ...state, patients: [...state.patients, patient] });
  }
  await logEvent(s.id, "onboarding_done", { durationMs: d.durationMs, screensChanged: d.changed, newPatient: !main });
  return { ok: true };
}

export async function testerReset() {
  const s = await requireSession();
  await resetSession(s.id);
  navigate("/patient");
}

// ---- Check-in (CHK-03 to CHK-10) ----

const CheckinSchema = z.object({
  fields: DiaryEntrySchema, // null = "I don't know" (CHK-16)
  mode: z.enum(["full", "rough"]),
  habits: z.array(z.enum(HABIT_KEYS)),
  medicines: z.array(z.string().trim().min(1).max(60)).max(5), // names, from the patient's list or new (MED-02)
  wokeReasons: z.array(z.enum(WOKE_REASON_KEYS)),
  wakeNote: z.string().trim().max(500).nullable(),
  story: z.string().max(2000).nullable(),
  quote: z.string().max(300).nullable(),
  dayNote: z.string().trim().max(500).nullable(),
  providerNotes: z.array(z.string().trim().min(1).max(200)).max(8), // CHK-15
  aiMode: z.enum(["ai", "fallback", "manual"]),
  aiFieldsCorrected: z.number().int().min(0).max(8),
  durationMs: z.number().int().min(0),
  /** The habit card being tried, if the patient answered whether they did it (HAB-08). */
  card: z.object({ id: z.enum(CARD_IDS), done: z.boolean() }).nullable(),
});
export type CheckinInput = z.infer<typeof CheckinSchema>;

export type CheckinResult =
  | { ok: false; errors: string[] }
  | {
      ok: true;
      nightId: string;
      diaryTstMin: number | null;
      watchTstMin: number | null;
      mismatch: boolean;
      streak: { logged: number; window: number };
      dayStreak: DayStreak;
      week: ReturnType<typeof weekMornings>;
      /** The last 7 nights, oldest first, for the small chart on the Saved screen. */
      recent: { date: string; tstMin: number | null }[];
      /** Median total sleep of the 7 nights before those, to show the trend. */
      prevWeekTstMin: number | null;
      snapshotNights: number;
      /** The habit card answered in this check-in: did it last night, day of the 14, evenings done so far. */
      card: { didIt: boolean; day: number; done: number } | null;
    };

export async function saveCheckin(input: CheckinInput): Promise<CheckinResult> {
  const s = await requireSession();
  const parsed = CheckinSchema.safeParse(input);
  if (!parsed.success) return { ok: false, errors: ["Some answers are missing or out of range."] };
  const d = parsed.data;
  const issues = consistencyIssues(d.fields);
  if (issues.length) return { ok: false, errors: issues };

  const main = await mainPatient(s.id);
  if (!main) return { ok: false, errors: ["No patient in this demo session."] };

  const date = addDays(s.today, -1); // last night, dated by its evening
  const watchTstMin = main.patient.watchConnected ? await simulatedWatch.totalSleepFor(date, d.fields) : null;
  const night = NightSchema.parse({
    ...d.fields,
    date,
    mode: d.mode,
    habits: d.habits,
    medicines: d.medicines,
    // The type comes from the patient's own list; a new medicine has no known type yet.
    sleepAid:
      d.medicines
        .map((name) => main.patient.medications.find((m) => m.name.toLowerCase() === name.toLowerCase())?.kind)
        .find(Boolean) ?? null,
    wokeReasons: d.wokeReasons,
    wakeNote: d.wakeNote || null,
    note: d.story,
    quote: d.story ? verifyQuote(d.quote, d.story) : null, // AI-04, checked again on save
    dayNote: d.dayNote || null,
    providerNotes: d.providerNotes,
    watchTstMin,
  });
  // One entry per night: saving again replaces it (CHK-12).
  updatePatient(main.patient.id, (p) => ({ ...p, nights: [...p.nights.filter((n) => n.date !== date), night] }));

  // HAB-08: a sticker for the habit card, if last night is one of its evenings.
  let card: { didIt: boolean; day: number; done: number } | null = null;
  const trial = openTrial(main.trials);
  if (d.card && trial && trial.card === d.card.id && asksAbout(trial, date)) {
    const checks = { ...trial.checks, [date]: d.card.done };
    updateOpenTrial(main.patient.id, (t) => ({ ...t, checks }));
    card = { didIt: d.card.done, day: trialDay(trial, s.today), done: doneCount({ ...trial, checks }) };
  }

  await logEvent(s.id, "checkin_saved", {
    date,
    mode: d.mode,
    aiMode: d.aiMode,
    aiFieldsCorrected: d.aiFieldsCorrected,
    durationMs: d.durationMs,
    hasDayNote: Boolean(d.dayNote),
    providerNotes: d.providerNotes.length,
    unknownAnswers: Object.values(d.fields).filter((v) => v === null).length,
  });

  const dates = [...main.nights.map((n) => n.date), date];
  const all = [...main.nights.filter((n) => n.date !== date), night];
  const tstOn = (day: string) => {
    const n = all.find((x) => x.date === day);
    return n ? nightMetrics(n).tstMin : null;
  };
  const prev = Array.from({ length: 7 }, (_, i) => tstOn(addDays(date, -13 + i))).filter((v): v is number => v != null);
  return {
    ok: true,
    nightId: nightIdOf(main.patient.id, date),
    diaryTstMin: nightMetrics(night).tstMin,
    watchTstMin,
    mismatch: isWatchMismatch(night),
    streak: forgivingStreak(dates, s.today),
    dayStreak: dayStreak(dates, s.today),
    week: weekMornings(dates, s.today),
    recent: Array.from({ length: 7 }, (_, i) => {
      const day = addDays(date, i - 6);
      return { date: day, tstMin: tstOn(day) };
    }),
    prevWeekTstMin: median(prev),
    snapshotNights: new Set(dates.filter((x) => x >= addDays(s.today, -56))).size,
    card,
  };
}

export async function answerWatch(nightId: string, answer: "lying_awake" | "took_off" | "not_sure") {
  const s = await requireSession();
  const main = await mainPatient(s.id);
  if (!main) return;
  updatePatient(main.patient.id, (p) => ({
    ...p,
    nights: p.nights.map((n) => (nightIdOf(p.id, n.date) === nightId ? { ...n, watchAnswer: answer } : n)),
  }));
  await logEvent(s.id, "watch_answer", { answer });
}

// ---- Habit cards (HAB-08): one card at a time, for 14 evenings ----

const StartCardSchema = z.object({
  card: z.enum(CARD_IDS),
  plan: z.string().trim().max(200),
  source: z.enum(["self", "diary"]),
});

/** Starts a card tonight. Fails if another card is still open (one at a time). */
export async function startHabitCard(input: z.infer<typeof StartCardSchema>): Promise<{ ok: false; error: string } | undefined> {
  const s = await requireSession();
  const parsed = StartCardSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Something is missing." };
  const d = parsed.data;
  const main = await mainPatient(s.id);
  if (!main) return { ok: false, error: "No patient in this demo session." };
  if (openTrial(main.trials)) return { ok: false, error: "One card at a time. Finish your current card first." };
  const trial: HabitTrial = {
    id: `${d.card}:${s.today}`,
    card: d.card,
    startDate: s.today,
    plan: d.plan || null,
    source: d.source,
    checks: {},
    outcome: null,
    endedOn: null,
    hard: null,
  };
  updatePatient(main.patient.id, (p) => ({ ...p, trials: [...(p.trials ?? []), trial] }));
  await logEvent(s.id, "habit_card_started", { card: d.card, source: d.source, ownPlan: d.plan !== "" });
  navigate("/patient/habits");
}

/** Stops the open card early. It stays in the history ("stopped after 6 days"), which is useful too. */
export async function stopHabitCard() {
  const s = await requireSession();
  const main = await mainPatient(s.id);
  const trial = main && openTrial(main.trials);
  if (!main || !trial) return;
  updateOpenTrial(main.patient.id, (t) => ({ ...t, outcome: "stopped", endedOn: s.today }));
  await logEvent(s.id, "habit_card_stopped", { card: trial.card, day: trialDay(trial, s.today) });
}

const FinishCardSchema = z.object({
  keep: z.boolean(),
  hard: z.union([z.literal(1), z.literal(2), z.literal(3)]).nullable(),
});

/** After the 14 evenings: keep the habit or not, and how hard it was. */
export async function finishHabitCard(input: z.infer<typeof FinishCardSchema>) {
  const s = await requireSession();
  const parsed = FinishCardSchema.safeParse(input);
  const main = await mainPatient(s.id);
  const trial = main && openTrial(main.trials);
  if (!parsed.success || !main || !trial) return;
  const lastNightLogged = main.nights.some((n) => n.date === addDays(s.today, -1));
  if (trialStatus(trial, s.today, lastNightLogged) !== "review") return;
  const d = parsed.data;
  updateOpenTrial(main.patient.id, (t) => ({ ...t, outcome: d.keep ? "kept" : "not_kept", hard: d.hard, endedOn: s.today }));
  await logEvent(s.id, "habit_card_finished", { card: trial.card, keep: d.keep, hard: d.hard });
}

// ---- Sharing the Snapshot (VIS-04, PRIV-04): nothing reaches the provider until the patient approves ----

export async function setSharing(share: boolean) {
  const s = await requireSession();
  const main = await mainPatient(s.id);
  if (!main) return;
  updatePatient(main.patient.id, (p) => ({ ...p, sharedAt: share ? new Date().toISOString() : null }));
  await logEvent(s.id, share ? "snapshot_shared" : "snapshot_unshared");
}

// ---- Session log (DEMO-11) ----

export async function logClientEvent(type: "checkin_started" | "snapshot_viewed", data: Record<string, unknown>) {
  // Never changes page: it also runs as a page closes.
  const s = await currentSession();
  if (s) await logEvent(s.id, type, data);
}
