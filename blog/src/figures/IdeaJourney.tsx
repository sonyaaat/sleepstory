import type { ReactNode } from "react";
import { ArrowDown, ArrowRight, Bot, Layers, MessageSquareQuote, Smartphone, Stethoscope } from "lucide-react";
import { cn } from "@/lib/utils";
import { img, SourceChip, Zoomable } from "@/components/blog/primitives";
import { INSIGHTS } from "@/figures/AffinityBoard";

/**
 * Section 4: how the first ideas came about, weeks 3 to 6, one stage per scroll step.
 * Everything here is from the team notebook (D2–D4) and the co-creation slides.
 */
type Stage = { week: string; short: string; had: ReactNode; heard: ReactNode; decided: ReactNode; insights?: number[] };

const STAGES: Stage[] = [
  {
    week: "Week 3",
    short: "Too broad",
    had: "Health monitoring between visits, for any long-term condition",
    heard: (
      <>
        <SourceChip kind="ta">TA</SourceChip> feedback: “This is a very broad problem”
      </>
    ),
    decided: "One condition: insomnia",
  },
  {
    week: "Week 4",
    short: "6 personas",
    had: "A problem statement for a family physician and a patient with insomnia",
    heard: "Each of us mapped AI capabilities for one persona and rated impact, effort and risk",
    decided: "Most cards used AI to watch for changes between visits and summarize them",
  },
  {
    week: "Week 4",
    short: "Sketches",
    had: "A timed ideation session",
    heard: "Six sketches each under constraints such as “no technology”, then we swapped sheets and built on each other's ideas",
    decided: "Every idea ranked by how feasible it is",
  },
  {
    week: "Week 4",
    short: "3 ideas",
    had: "Each member's favourite idea",
    heard: "We grouped them and ranked them by feasibility again",
    decided: "Three ideas to develop (right)",
  },
  {
    week: "Week 5",
    short: "2 concepts",
    had: "Three ideas",
    heard: "We joined the daily AI check-in (idea 2) with a summary before the visit (idea 1), and made a paper version",
    decided: "The AI organizes sleep data; only the provider decides treatment",
    insights: [0, 1],
  },
  {
    week: "Week 6",
    short: "Co-creation",
    had: "Two concepts",
    heard: "Feedback from community partners and instructors",
    decided: "A clear user group, a watch-vs-diary check, and Sleep Habit Cards instead of a second tracker",
    insights: [1, 3],
  },
];

const PERSONAS = [
  { src: "usecase-sofiia", who: "Student, 25, with insomnia", by: "Sofiia", sleep: true },
  { src: "usecase-melvin", who: "Medical office assistant", by: "Melvin" },
  { src: "usecase-sakethiya", who: "Nurse at a rural clinic", by: "Sakethiya" },
  { src: "usecase-lara", who: "Man, 62, after a mild stroke", by: "Lara" },
  { src: "usecase-abony", who: "Woman, 52, with hip arthritis", by: "Abony" },
  { src: "usecase-anam", who: "Man, 70, with Alzheimer's", by: "Anam" },
];

const CONDITIONS = ["Heart failure", "COPD", "Type 2 diabetes", "Hypertension", "Depression"];

const IDEAS = [
  { n: 1, t: "One health record with an AI assistant", d: "Wearable data and daily self-reports; the AI picks out what changed before a visit" },
  { n: 2, t: "Gamified tracking with an AI companion", d: "Streaks for a short daily chat; answers become tracked data" },
  { n: 3, t: "AI monitoring that alerts the clinic", d: "Unusual changes trigger a call from a nurse or an earlier visit" },
];

const PARTNERS: { who: string; icon: typeof Bot; said: string; changed: string }[] = [
  { who: "Ontario Health Team rep.", icon: Stethoscope, said: "Say who it is for and where the data is stored", changed: "Students and young adults; data stays in Canada" },
  { who: "Instructor", icon: MessageSquareQuote, said: "Both ideas are just tracking", changed: "The paper tracker became Sleep Habit Cards" },
  { who: "Instructor", icon: MessageSquareQuote, said: "Self-reports can check the tracker", changed: "A watch-vs-diary check in the app" },
  { who: "Patient partner", icon: Bot, said: "An AI plan made from audio once missed the whole picture", changed: "Patients check each summary before it is shared" },
  { who: "Instructor", icon: Layers, said: "Look at the apps that already exist", changed: "We reviewed 17 sleep apps and services" },
];

const CONCEPTS = [
  {
    name: "AI sleep assistant",
    icon: Smartphone,
    slide: "cc-tech-idea",
    steps: [
      { when: "Morning", what: "tell the AI about the night" },
      { when: "Evening", what: "log caffeine, alcohol, stress" },
      { when: "Before a visit", what: "a one-page summary for the provider" },
    ],
  },
  {
    name: "Paper sleep tracker",
    icon: Layers,
    slide: "cc-cards-idea",
    steps: [
      { when: "Morning", what: "a coloured sticker for the night" },
      { when: "Evening", what: "tick boxes for habits" },
      { when: "Before a visit", what: "bring the sheets to the provider" },
    ],
  },
];

function Media({ step }: { step: number }) {
  if (step === 0)
    return (
      <div className="flex h-full flex-col items-center justify-center gap-5">
        <div className="flex max-w-lg flex-wrap justify-center gap-2">
          {CONDITIONS.map((c) => (
            <span key={c} className="rounded-full bg-muted px-3 py-1.5 text-sm text-muted-foreground line-through decoration-1">
              {c}
            </span>
          ))}
          <span className="rounded-full bg-muted px-3 py-1.5 text-sm text-muted-foreground">…</span>
        </div>
        <div className="max-w-sm rounded-2xl bg-white p-4 text-night shadow-lg ring-1 ring-border">
          <p className="text-xs font-bold tracking-wider uppercase opacity-60">Our teaching assistant</p>
          <p className="mt-1 text-lg font-semibold">“This is a very broad problem”</p>
        </div>
        <ArrowDown className="size-5 text-primary dark:text-brand" />
        <span className="rounded-full bg-brand px-5 py-2 font-display text-xl text-brand-foreground shadow">Insomnia</span>
      </div>
    );
  if (step === 1)
    return (
      <div className="grid h-full grid-cols-2 content-center gap-3 sm:grid-cols-3">
        {PERSONAS.map((p) => (
          <figure key={p.src} className={cn("overflow-hidden rounded-2xl bg-white ring-1", p.sleep ? "ring-2 ring-brand" : "ring-border")}>
            <Zoomable src={img(p.src)} alt={`AI use case card by ${p.by}: ${p.who}`} className="aspect-[4/3] w-full object-cover object-top" />
            <figcaption className="border-t border-border/60 px-2.5 py-1.5 text-night">
              <span className="block text-xs leading-tight font-bold">{p.who}</span>
              <span className="text-[0.7rem] text-night/60">by {p.by}</span>
            </figcaption>
          </figure>
        ))}
      </div>
    );
  if (step === 2)
    return (
      <div className="grid h-full grid-cols-3 content-center gap-3">
        {["brainstorm-1", "brainstorm-2", "brainstorm-3"].map((s, i) => (
          <div key={s} className="overflow-hidden rounded-2xl ring-1 ring-border/60">
            <Zoomable src={img(s)} alt={`Brainstorming sheet ${i + 1}: six hand-written solution sketches`} className="aspect-[3/4] w-full object-cover" />
          </div>
        ))}
      </div>
    );
  if (step === 3)
    return (
      <div className="grid h-full content-center gap-3 sm:grid-cols-[1.1fr_1fr]">
        <div className="overflow-hidden rounded-2xl ring-1 ring-border/60">
          <Zoomable src={img("ideas-grouped")} alt="Each member's favourite ideas, ranked by feasibility on one sheet" className="aspect-[4/3] w-full object-cover" />
        </div>
        <ol className="space-y-2.5 self-center">
          {IDEAS.map((x) => (
            <li key={x.n} className="rounded-2xl bg-surface-2 p-4 ring-1 ring-border/60">
              <p className="flex items-center gap-2.5 text-base leading-snug font-bold">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary text-xs text-primary-foreground dark:bg-brand dark:text-brand-foreground">{x.n}</span>
                {x.t}
              </p>
              <p className="mt-1.5 text-[0.95rem] leading-snug">{x.d}</p>
            </li>
          ))}
        </ol>
      </div>
    );
  if (step === 4)
    return (
      <div className="grid h-full content-center gap-4 sm:grid-cols-2">
        {CONCEPTS.map((c) => (
          <div key={c.name} className="rounded-2xl bg-surface-2 p-4 ring-1 ring-border/60">
            <div className="flex items-center justify-between gap-2">
              <p className="flex items-center gap-2 text-lg font-bold">
                <c.icon className="size-5" /> {c.name}
              </p>
              <div className="w-16 shrink-0 overflow-hidden rounded-md ring-1 ring-border/60" title="Original slide">
                <Zoomable src={img(c.slide)} alt={`Our co-creation slide: ${c.name}`} className="aspect-video w-full object-cover" />
              </div>
            </div>
            <ol className="mt-3 space-y-2">
              {c.steps.map((x, i) => (
                <li key={x.when} className="flex items-center gap-3 rounded-xl bg-card px-3 py-2.5 ring-1 ring-border/50">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground dark:bg-brand dark:text-brand-foreground">{i + 1}</span>
                  <span className="text-base leading-snug">
                    <b>{x.when}:</b> {x.what}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        ))}
      </div>
    );
  return (
    <div className="flex h-full flex-col justify-center">
      <div className="grid grid-cols-[1fr_auto_1fr] items-end gap-x-3 px-3.5 pb-2 text-xs font-bold tracking-wider text-muted-foreground uppercase">
        <span>They said</span>
        <span className="w-5" />
        <span>We changed</span>
      </div>
      <ul className="space-y-2">
        {PARTNERS.map((p, i) => (
          <li key={i} className="grid grid-cols-[1fr_auto_1fr] items-center gap-x-3 rounded-2xl bg-surface-2 px-3.5 py-2.5 ring-1 ring-border/60">
            <div>
              <p className="flex items-center gap-1.5 text-[0.7rem] font-bold tracking-wide text-muted-foreground uppercase">
                <p.icon className="size-3.5" /> {p.who}
              </p>
              <p className="mt-0.5 text-[0.95rem] leading-snug">{p.said}</p>
            </div>
            <ArrowRight className="size-5 text-brand" />
            <p className="text-base leading-snug font-bold text-primary dark:text-brand">{p.changed}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** step 0 too broad · 1 personas · 2 sketches · 3 three ideas · 4 two concepts · 5 co-creation. */
export function IdeaJourney({ step = 0, go }: { step?: number; go?: (i: number) => void }) {
  const s = STAGES[step];
  return (
    <div className="rounded-3xl bg-card p-4 ring-1 ring-border/60 sm:p-6">
      {/* week rail */}
      <div className="relative flex justify-between gap-1" role="tablist" aria-label="Weeks">
        <div className="absolute top-4 right-5 left-5 h-0.5 bg-border" aria-hidden="true" />
        <div className="absolute top-4 left-5 h-0.5 bg-brand transition-all duration-500" style={{ width: `calc((100% - 2.5rem) * ${step / (STAGES.length - 1)})` }} aria-hidden="true" />
        {STAGES.map((x, i) => (
          <button key={i} role="tab" aria-selected={i === step} onClick={() => go?.(i)} className="relative z-10 flex min-w-0 flex-1 flex-col items-center gap-1 text-center">
            <span className={cn("flex size-8 items-center justify-center rounded-full border-2 text-sm font-bold transition", i === step ? "scale-110 border-brand bg-brand text-brand-foreground" : i < step ? "border-brand bg-card text-foreground" : "border-border bg-card text-muted-foreground")}>{i + 1}</span>
            <span className={cn("text-[0.7rem] leading-tight font-bold sm:text-xs", i !== step && "text-muted-foreground")}>{x.short}</span>
            <span className="hidden text-[0.65rem] text-muted-foreground sm:block">{x.week}</span>
          </button>
        ))}
      </div>

      {/* the artefact */}
      <div key={step} className="mt-5 min-h-[17rem] animate-in fade-in duration-500 sm:min-h-[19rem]">
        <Media step={step} />
      </div>

      {/* what came out */}
      <div className="mt-5 flex items-start gap-3 rounded-2xl border-l-4 border-brand bg-brand-soft px-4 py-3">
        <ArrowRight className="mt-1 size-4 shrink-0 text-primary dark:text-brand" />
        <p className="text-base leading-snug">
          <span className="font-bold">What came out: </span>
          {s.decided}
        </p>
      </div>
      {s.insights && (
        <p className="mt-2.5 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
          Links to insight
          {s.insights.map((i) => (
            <span key={i} className="rounded-full bg-primary px-2 py-0.5 font-semibold text-primary-foreground dark:bg-brand dark:text-brand-foreground">
              {i + 1}. {INSIGHTS[i]}
            </span>
          ))}
        </p>
      )}
    </div>
  );
}
