// The sleep habit cards (HAB-08): the team's paper deck (the non-tech solution), inside the app.
// The patient tries one card at a time for 14 evenings; the morning check-in records whether it was done,
// and code compares sleep on those nights with the 2 weeks before (habit-trials.ts).
// The wording follows the paper cards. Each card names where its "why" comes from.

import type { HabitKey } from "./schema";

/** How long a card is tried, in evenings. */
export const TRIAL_DAYS = 14;

export const CARD_IDS = [
  "caffeine-cutoff",
  "sunlight-start",
  "work-wind-down",
  "prep-tonight",
  "block-blue-light",
  "exercise-regularly",
  "mindful-planning",
  "eat-early",
  "consistent-wake-up",
  "find-your-noise",
] as const;
export type CardId = (typeof CARD_IDS)[number];

/**
 * How the morning check-in can tell whether the card was done, without asking:
 * - avoid: the card means not doing a habit that has a diary chip ("Late caffeine"), so a ticked chip = not done;
 * - do: the card is a habit with a chip ("Exercised"), so a ticked chip = done;
 * - wake: done when the wake up time is within 30 minutes of the patient's usual time.
 * Cards without a link are answered with one tap.
 */
export type CardLink = { kind: "avoid" | "do"; habit: HabitKey } | { kind: "wake" } | null;

export interface HabitCard {
  id: CardId;
  title: string;
  /** The front of the card: what to do. */
  action: string;
  /** "Why is it helpful?" on the back. */
  why: string;
  tips: string[];
  /** A starting plan in the "After ___, I'll ___" form (Tiny Habits), taken from the card's tip. */
  plan: string;
  link: CardLink;
  /** What the morning check-in asks about: yesterday, or this morning (the wake up card). */
  asks: "yesterday" | "this morning";
  /** Diary habits that, when linked to worse nights, make this card a suggestion. */
  suggestFor: HabitKey[];
  /** Where the "why" comes from; null = a tip from the team's deck without a study behind it. */
  source: string | null;
}

export const HABIT_CARDS: HabitCard[] = [
  {
    id: "caffeine-cutoff",
    title: "Caffeine Cutoff",
    action: "No coffee, black or green tea, or energy drinks after 2 pm.",
    why: "Caffeine stays in the body for many hours and can keep you from falling asleep.",
    tips: ["Caffeine can hide in cola, chocolate and pre-workout drinks.", "After lunch, make a cup of herbal tea."],
    plan: "After lunch, I'll make herbal tea instead of coffee.",
    link: { kind: "avoid", habit: "caffeine_late" },
    asks: "yesterday",
    suggestFor: ["caffeine_late"],
    source: "Drake et al., 2013, Journal of Clinical Sleep Medicine",
  },
  {
    id: "sunlight-start",
    title: "Sunlight Start",
    action: "Spend 10–15 minutes outside in natural light after waking up.",
    why: "Morning light sets your body clock, which helps you keep a steady sleep schedule.",
    tips: ["Take a short walk soon after waking up, or have breakfast outside.", "After getting dressed, step outside for a few minutes."],
    plan: "After getting dressed, I'll step outside for 10 minutes.",
    link: null,
    asks: "yesterday",
    suggestFor: [],
    source: "Blume et al., 2019, Somnologie",
  },
  {
    id: "work-wind-down",
    title: "Work Wind Down",
    action: "Stop working 1–2 hours before your planned bedtime.",
    why: "Work and study right before bed keep your mind active, which makes it harder to fall asleep.",
    tips: ["Set a realistic cut-off time and switch to something relaxing.", "After your cut-off, start your night routine: read a book or take a warm bath."],
    plan: "After 10:30 pm, I'll close my laptop and start my night routine.",
    link: { kind: "avoid", habit: "late_study" },
    asks: "yesterday",
    suggestFor: ["late_study"],
    source: "Harvey, 2002, Behaviour Research and Therapy",
  },
  {
    id: "prep-tonight",
    title: "Prep Tonight",
    action: "Prepare breakfast or lunch the night before, to make mornings easier.",
    why: "Getting meals ready ahead lowers morning stress, so you start the day calmer.",
    tips: ["Keep it simple: sandwiches, overnight oats, leftovers.", "After dinner, pack tomorrow's food while you're still in the kitchen."],
    plan: "After dinner, I'll pack tomorrow's lunch.",
    link: null,
    asks: "yesterday",
    suggestFor: [],
    source: null,
  },
  {
    id: "block-blue-light",
    title: "Block Blue Light",
    action: "Put your phone and other screens away 30–60 minutes before sleeping.",
    why: "Light from screens holds back melatonin, the hormone that makes you sleepy.",
    tips: ["Before getting into bed, put your phone out of arm's reach.", "Read a paper book or write in a journal instead."],
    plan: "After brushing my teeth, I'll leave my phone on the desk.",
    link: { kind: "avoid", habit: "screens_bed" },
    asks: "yesterday",
    suggestFor: ["screens_bed"],
    source: "Chang et al., 2015, PNAS",
  },
  {
    id: "exercise-regularly",
    title: "Exercise Regularly",
    action: "Try 30 minutes of moderate exercise each day.",
    why: "Exercise helps set your body clock, deepens sleep and lowers stress.",
    tips: ["Aim for the afternoon or early evening, between 4 and 7 pm.", "After getting home, change into exercise clothes right away."],
    plan: "After my last class, I'll go for a 30-minute walk.",
    link: { kind: "do", habit: "exercise" },
    asks: "yesterday",
    suggestFor: [],
    source: "Kredlow et al., 2015, Journal of Behavioral Medicine",
  },
  {
    id: "mindful-planning",
    title: "Mindful Planning",
    action: "Write down 2–3 things you want to do tomorrow.",
    why: "Putting tomorrow on paper clears your mind and eases worries at bedtime.",
    tips: ["Use a notebook or sticky note, and keep it where you'll see it tomorrow.", "After getting into bed, take 5 minutes to write down your thoughts."],
    plan: "After getting into bed, I'll write tomorrow's 3 things on a sticky note.",
    link: null,
    asks: "yesterday",
    suggestFor: ["stress"],
    source: "Scullin et al., 2018, Journal of Experimental Psychology: General",
  },
  {
    id: "eat-early",
    title: "Eat Early",
    action: "Avoid large meals in the 3 hours before bedtime.",
    why: "A big meal late can upset your stomach and disturb your sleep.",
    tips: ["If you're hungry, have a light snack: crackers, berries, a banana or warm milk.", "After an early dinner, plan tomorrow's meals."],
    plan: "After 8 pm, I'll only have a light snack.",
    link: null,
    asks: "yesterday",
    suggestFor: [],
    source: "St-Onge et al., 2016, Advances in Nutrition",
  },
  {
    id: "consistent-wake-up",
    title: "Consistent Wake-Up",
    action: "Wake up at the same time every day.",
    why: "A steady wake up time gives your body a predictable rhythm, so falling asleep at night gets easier.",
    tips: ["Use a sunrise alarm, or put your alarm across the room.", "After turning off your alarm, open the curtains for natural light."],
    plan: "After my alarm goes off, I'll get up and open the curtains.",
    link: { kind: "wake" },
    asks: "this morning",
    suggestFor: [],
    source: "Edinger et al., 2021, Journal of Clinical Sleep Medicine",
  },
  {
    id: "find-your-noise",
    title: "Find Your Noise",
    action: "Sleep with a soothing sound, or with no sound at all.",
    why: "A steady sound can cover distracting noises and help you relax, but it doesn't work for everyone.",
    tips: ["Try a fan, an air purifier or a sound machine.", "If sounds don't help, close doors and windows and sleep in quiet."],
    plan: "Before turning off the lights, I'll turn on the fan.",
    link: null,
    asks: "yesterday",
    suggestFor: [],
    source: "Riedy et al., 2021, Sleep Medicine Reviews",
  },
];

export function cardById(id: CardId): HabitCard {
  return HABIT_CARDS.find((c) => c.id === id)!;
}

export function isCardId(id: string): id is CardId {
  return (CARD_IDS as readonly string[]).includes(id);
}
