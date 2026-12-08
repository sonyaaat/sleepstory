// Numbering for every visual, in reading order. Text refers to them with <FigRef id="..." />,
// so each visual is both captioned and referred to in the text (PO3 "Visuals" requirement).
export const FIGURES = [
  "memory", // 1 Problem
  "stakeholders", // 2
  "affinity", // 3 Inquiry
  "ideation", // 4 Ideas
  "compare", // 5
  "timeline", // 6 Iteration
  "ai", // 7
  "testing", // 8 Evaluation
  "textcuts", // 9
  "final", // 10 Reflection
] as const;

export const TABLES = ["feedback", "goals"] as const;

export type FigId = (typeof FIGURES)[number];
export type TableId = (typeof TABLES)[number];

export const figNumber = (id: FigId) => FIGURES.indexOf(id) + 1;
export const tableNumber = (id: TableId) => TABLES.indexOf(id) + 1;

export const GLOSSARY: Record<string, string> = {
  pcp: "A family physician or nurse practitioner: the first health professional people see, and the one who usually manages insomnia.",
  cbti: "Cognitive behavioural therapy for insomnia: a structured, drug-free treatment that changes sleep habits, schedules and thoughts about sleep. It is the recommended first-line treatment for chronic insomnia.",
  diary: "A short daily log of the night: bedtime, how long it took to fall asleep, wakings, wake time and how rested you feel. The Consensus Sleep Diary is the standard version used by clinicians and researchers.",
  peakend: "The tendency to judge a whole period by its most intense moment and its most recent one.",
  walkthrough: "A usability test: a person tries a task without instructions while the designers watch, step by step, where they hesitate or go wrong.",
  cocreation: "A session where we presented early ideas to community partners and reshaped them together.",
  demoday: "The end-of-term showcase where instructors, community partners and classmates tried every team's prototypes and left written feedback.",
  partners: "People from outside the university, such as health organisations and patients with lived experience, who advised the course teams.",
  wearable: "A smartwatch, ring or fitness band that estimates sleep from movement and heart rate.",
  selfhosted: "An AI model that runs on our own server, so the patient's words are not sent to a public AI service.",
  phipa: "Ontario's Personal Health Information Protection Act, which sets how health information may be collected, stored and shared.",
  ta: "Teaching assistant: the course staff member who reviewed our work every week.",
};
