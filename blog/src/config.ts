// DRAFT = true shows the team toolbar (word counts, red "to edit" items, rubric checklist).
// Set it to false before submitting: red items must be resolved first.
export const DRAFT = false;

export const LINKS = {
  prototype: "https://sonyaaat.github.io/sleepstory/",
  video: "https://sonyaaat.github.io/sleepstory/media/sleepsnap-final-prototype-walkthrough.mp4",
  code: "https://github.com/sonyaaat/sleepstory",
};

export const TEAM = [
  "Sofiia Tkach",
  "Lara DeCunha",
  "Abony Gomes",
  "Anam Iftikhar",
  "Sakethiya Kopalakrishnan",
  "Melvin Mokhtari",
];

/** The seven sections the PO3 guide requires, in order, with its word targets. */
export const SECTIONS = [
  { id: "problem", n: 1, title: "The Problem", words: [150, 200] },
  { id: "stakeholders", n: 2, title: "Stakeholders", words: [100, 150] },
  { id: "inquiry", n: 3, title: "Contextual Inquiry", words: [250, 350] },
  { id: "ideas", n: 4, title: "Initial Design Ideas", words: [250, 350] },
  { id: "iteration", n: 5, title: "Design Iteration", words: [250, 300] },
  { id: "evaluation", n: 6, title: "Evaluation & Testing", words: [200, 300] },
  { id: "reflection", n: 7, title: "Reflection", words: [300, 350] },
] as const;
