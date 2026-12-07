// Onboarding answers (ONB-01 to ONB-05). Shared by the onboarding screens and the server action.

import { z } from "zod";
import { MedicationSchema, type Medication } from "./medications";
import { IsiAnswersSchema, ScreeningSchema } from "./questionnaires";
import { isClock } from "./time";

export const CAFFEINE_OPTIONS = ["None", "Before 2 pm only", "Sometimes after 2 pm", "Often after 2 pm"] as const;
export const ALCOHOL_OPTIONS = ["Rarely", "Weekends only", "Most days"] as const;
export const EXERCISE_OPTIONS = ["Rarely", "1–2 times a week", "3+ times a week"] as const;

const clock = z.string().refine(isClock, "Expected HH:MM");

/** Who the patient is: asked only from a tester who starts as themselves (DEMO-02). Maya's is fixed. */
export const ProfileSchema = z.object({
  name: z.string().trim().min(1).max(40),
  age: z.number().int().min(13).max(110),
});
export type Profile = z.infer<typeof ProfileSchema>;

export const OnboardingSchema = z.object({
  consent: z.literal(true),
  profile: ProfileSchema.optional(),
  visitDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  reminderTime: clock,
  watchConnected: z.boolean(),
  usual: z.object({
    inBed: clock,
    outOfBed: clock,
    caffeine: z.enum(CAFFEINE_OPTIONS),
    alcohol: z.enum(ALCOHOL_OPTIONS),
    exercise: z.enum(EXERCISE_OPTIONS),
    /** Any other habits the patient wants to mention, in their own words. */
    other: z.array(z.string().trim().min(1).max(40)).max(8),
  }),
  medications: z.array(MedicationSchema).max(8),
  isi: IsiAnswersSchema,
  screening: ScreeningSchema,
  /** How many screens the tester changed from Maya's pre-filled answers (session log). */
  changed: z.number().int().min(0).max(10),
  durationMs: z.number().int().min(0),
});
export type OnboardingInput = z.infer<typeof OnboardingSchema>;

/** The answers themselves, without the consent tick and the session-log numbers. */
export type OnboardingAnswers = Omit<OnboardingInput, "consent" | "changed" | "durationMs">;

/**
 * The answers while they are being filled in. Nothing is picked for the tester who starts as
 * themselves (DEMO-02): "" or null means "not answered yet".
 */
export interface OnboardingDraft {
  /** Asked only when starting as yourself; the age is text while it is typed. */
  profile: { name: string; age: string } | null;
  visitDate: string;
  reminderTime: string;
  watchConnected: boolean;
  usual: {
    inBed: string;
    outOfBed: string;
    caffeine: (typeof CAFFEINE_OPTIONS)[number] | null;
    alcohol: (typeof ALCOHOL_OPTIONS)[number] | null;
    exercise: (typeof EXERCISE_OPTIONS)[number] | null;
    other: string[];
  };
  medications: Medication[];
  isi: (number | null)[];
  screening: {
    snoringOrApnea: boolean | null;
    restlessLegs: boolean | null;
    drowsyDriving: boolean | null;
    phq2: (number | null)[];
  };
}

/** Empty onboarding for a tester who starts as themselves. Only the reminder has a default. */
export function blankOnboarding(): OnboardingDraft {
  return {
    profile: { name: "", age: "" },
    visitDate: "",
    reminderTime: "07:30",
    watchConnected: false,
    usual: { inBed: "", outOfBed: "", caffeine: null, alcohol: null, exercise: null, other: [] },
    medications: [],
    isi: [null, null, null, null, null, null, null],
    screening: { snoringOrApnea: null, restlessLegs: null, drowsyDriving: null, phq2: [null, null] },
  };
}

/** Screens of the onboarding, in order. The check below uses the same numbers. */
export const ONBOARDING_STEPS = ["Welcome", "Your care", "Your usual day", "Sleep medicines", "Sleep check", "Safety"] as const;

/** Whether every question on one screen has an answer, so the patient can move on. */
export function stepAnswered(step: number, d: OnboardingDraft): boolean {
  switch (step) {
    case 1:
      return Boolean(d.visitDate) && (d.profile === null || ProfileSchema.safeParse(toProfile(d.profile)).success);
    case 2:
      return Boolean(d.usual.inBed && d.usual.outOfBed && d.usual.caffeine && d.usual.alcohol && d.usual.exercise);
    case 4:
      return d.isi.every((a) => a !== null);
    case 5: {
      const s = d.screening;
      return s.snoringOrApnea !== null && s.restlessLegs !== null && s.drowsyDriving !== null && s.phq2.every((a) => a !== null);
    }
    default:
      return true; // welcome (consent is checked on its own) and medicines (none is a valid answer)
  }
}

const toProfile = (p: { name: string; age: string }) => ({ name: p.name, age: /^\d+$/.test(p.age.trim()) ? Number(p.age) : NaN });

/** The finished answers, or null while a question is still open. */
export function completeOnboarding(d: OnboardingDraft): OnboardingAnswers | null {
  if (!ONBOARDING_STEPS.every((_, step) => stepAnswered(step, d))) return null;
  const parsed = OnboardingSchema.omit({ consent: true, changed: true, durationMs: true }).safeParse({
    ...d,
    profile: d.profile ? toProfile(d.profile) : undefined,
  });
  return parsed.success ? parsed.data : null;
}

/** The line shown on the habit screen: "Your usual day: …". */
export function usualDayLine(u: { caffeine: string; alcohol: string; exercise: string; otherHabits?: string[] }): string {
  const other = u.otherHabits?.length ? ` · ${u.otherHabits.map((h) => h.toLowerCase()).join(", ")}` : "";
  return `caffeine ${u.caffeine.toLowerCase()} · alcohol ${u.alcohol.toLowerCase()} · exercise ${u.exercise.toLowerCase()}${other}.`;
}
