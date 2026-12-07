import { describe, expect, it } from "vitest";
import { OnboardingSchema, blankOnboarding, completeOnboarding, stepAnswered, usualDayLine, type OnboardingDraft } from "@/core/onboarding";

const valid = {
  consent: true,
  visitDate: "2026-11-13",
  reminderTime: "07:30",
  watchConnected: true,
  usual: { inBed: "00:15", outOfBed: "08:15", caffeine: "Sometimes after 2 pm", alcohol: "Weekends only", exercise: "1–2 times a week", other: ["Studies in bed"] },
  medications: [{ name: "Melatonin", kind: "melatonin", startedBy: "self", plan: null }],
  isi: [3, 3, 2, 3, 3, 3, 3],
  screening: { snoringOrApnea: false, restlessLegs: false, drowsyDriving: true, phq2: [2, 1] },
  changed: 1,
  durationMs: 60000,
};

describe("onboarding", () => {
  it("accepts Maya's answers", () => {
    expect(OnboardingSchema.safeParse(valid).success).toBe(true);
  });
  it("requires consent", () => {
    expect(OnboardingSchema.safeParse({ ...valid, consent: false }).success).toBe(false);
  });
  it("rejects answers outside the offered options and malformed times", () => {
    expect(OnboardingSchema.safeParse({ ...valid, usual: { ...valid.usual, caffeine: "Lots" } }).success).toBe(false);
    expect(OnboardingSchema.safeParse({ ...valid, reminderTime: "7.30" }).success).toBe(false);
    expect(OnboardingSchema.safeParse({ ...valid, isi: [9, 0, 0, 0, 0, 0, 0] }).success).toBe(false);
  });
  it("writes the usual-day line shown on the habit screen", () => {
    expect(usualDayLine(valid.usual)).toBe("caffeine sometimes after 2 pm · alcohol weekends only · exercise 1–2 times a week.");
    expect(usualDayLine({ ...valid.usual, otherHabits: ["Studies in bed"] })).toBe(
      "caffeine sometimes after 2 pm · alcohol weekends only · exercise 1–2 times a week · studies in bed.",
    );
  });

  describe("starting as yourself (DEMO-02)", () => {
    const filled: OnboardingDraft = {
      profile: { name: " Sam ", age: "21" },
      visitDate: "2026-12-20",
      reminderTime: "07:30",
      watchConnected: false,
      usual: { inBed: "23:00", outOfBed: "07:00", caffeine: "None", alcohol: "Rarely", exercise: "Rarely", other: [] },
      medications: [],
      isi: [0, 1, 2, 3, 4, 0, 1],
      screening: { snoringOrApnea: false, restlessLegs: true, drowsyDriving: false, phq2: [0, 3] },
    };

    it("starts with nothing answered", () => {
      const blank = blankOnboarding();
      expect([1, 2, 4, 5].map((step) => stepAnswered(step, blank))).toEqual([false, false, false, false]);
      expect(stepAnswered(3, blank)).toBe(true); // no sleep medicines is an answer
      expect(completeOnboarding(blank)).toBeNull();
    });
    it("lets each screen through only when all of it is answered", () => {
      expect([1, 2, 3, 4, 5].every((step) => stepAnswered(step, filled))).toBe(true);
      expect(stepAnswered(1, { ...filled, profile: { name: "Sam", age: "" } })).toBe(false);
      expect(stepAnswered(1, { ...filled, profile: { name: "Sam", age: "7" } })).toBe(false);
      expect(stepAnswered(1, { ...filled, profile: null })).toBe(true); // Maya is not asked who she is
      expect(stepAnswered(2, { ...filled, usual: { ...filled.usual, alcohol: null } })).toBe(false);
      expect(stepAnswered(4, { ...filled, isi: [0, 1, 2, null, 4, 0, 1] })).toBe(false);
      expect(stepAnswered(5, { ...filled, screening: { ...filled.screening, phq2: [0, null] } })).toBe(false);
    });
    it("turns finished answers into what the server accepts", () => {
      const answers = completeOnboarding(filled);
      expect(answers?.profile).toEqual({ name: "Sam", age: 21 });
      expect(OnboardingSchema.safeParse({ ...answers, consent: true, changed: 0, durationMs: 1 }).success).toBe(true);
      expect(completeOnboarding({ ...filled, isi: [0, 1, 2, null, 4, 0, 1] })).toBeNull();
    });
  });
});
