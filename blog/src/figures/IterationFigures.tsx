import { type ReactNode } from "react";
import { ArrowRight, Layers, Smartphone } from "lucide-react";
import { cn } from "@/lib/utils";
import { img, SourceChip, Todo, Zoomable } from "@/components/blog/primitives";
import { Phone } from "@/components/blog/PhoneFrame";
import { Calendar, StickerSheets } from "@/figures/CardsFlow";

type Shot = { src: string; alt: string; phone?: boolean; portrait?: boolean };
type Lane = {
  what: string;
  shots: Shot[];
  changes: string[];
  because: ReactNode;
  side?: ReactNode;
  sideWide?: boolean;
  under?: ReactNode;
};
type Stage = {
  id: string;
  name: string;
  when: string;
  tech: Lane;
  cards: Lane;
};

const STAGES: Stage[] = [
  {
    id: "v0",
    name: "V.0: paper and grey screens",
    when: "Weeks 7–8",
    tech: {
      what: "Clickable grey wireframes: a morning text message, a spoken story, “Here's what I heard”, and “Was yesterday different from usual?”.",
      shots: [
        {
          src: "v0-wf-sms",
          alt: "V.0 wireframe: a morning text message with a link to the check-in",
          phone: true,
        },
        {
          src: "v0-wf-voice",
          alt: "V.0 wireframe: How did you sleep? with a big microphone button",
          phone: true,
        },
        {
          src: "v0-wf-review",
          alt: "V.0 wireframe: Here's what I heard, a list of diary answers",
          phone: true,
        },
        {
          src: "v0-wf-usual",
          alt: "V.0 wireframe: Was yesterday different from usual? with habit chips",
          phone: true,
        },
      ],
      changes: [
        "AI fills in only what the patient said; the rest stays blank",
        "Code checks every answer; unsure ones are marked",
        "Patient can answer “I don't know”",
      ],
      because: (
        <>
          <SourceChip kind="peer">Peers</SourceChip> asked how messy speech
          becomes reliable data;{" "}
          <SourceChip kind="partner">patient partner</SourceChip> had once
          received an AI action plan he couldn't correct.
        </>
      ),
    },
    cards: {
      what: "Habit tips on sticky notes, then printed cards with a weekly checklist and a level: Beginner, Intermediate or Pro.",
      shots: [
        {
          src: "nt-v0-stickies",
          alt: "Sticky notes on a table, each with one sleep habit tip",
        },
        {
          src: "nt-v0-card-front",
          alt: "V.0 Caffeine Cutoff card, front: black and white, a Beginner label and a weekly checklist",
          portrait: true,
        },
        {
          src: "nt-v0-card-back",
          alt: "V.0 Caffeine Cutoff card, back: why it is helpful, a tip, a habit stack and a fun fact",
          portrait: true,
        },
      ],
      changes: [
        "Levels removed",
        "Unclear words replaced by examples (a fan instead of “white noise”)",
        "A user guide added",
      ],
      because: (
        <>
          <SourceChip kind="peer">Peers</SourceChip>: a fixed level may not fit
          each person's needs, since what is hard is individual, and it added
          little useful information. Some terms were also unclear.
        </>
      ),
    },
  },
  {
    id: "v1",
    name: "V.1: shorter screens",
    when: "Week 9",
    tech: {
      what: "A night-themed app. Every screen got shorter, the check-in shrank from three pages to two, and medicines got their own section.",
      shots: [
        {
          src: "v1-story-after",
          alt: "V.1 story screen: tell us about last night, with six small hint tiles",
          phone: true,
        },
        {
          src: "v1-review-after",
          alt: "V.1 Here's what I heard: five answers with check marks and five sleep-quality faces",
          phone: true,
        },
        {
          src: "v1-habits-after",
          alt: "V.1 Anything else page: what woke you, medication and habit chips on one page",
          phone: true,
        },
        {
          src: "v1-saved-after",
          alt: "V.1 Saved screen with a 21-day streak, badges and last night's timeline",
          phone: true,
        },
      ],
      changes: [
        "Much less text to read in the check-in",
        "A clear Medication section",
        "Streak, badges, widget, night timeline, Edit after saving",
      ],
      because: (
        <>
          <SourceChip kind="peer">Peers</SourceChip> in 3 test rounds: too much
          text, melatonin had no place, nothing kept them coming back.{" "}
          <SourceChip kind="ta">TA</SourceChip>: “usual day” was hard to judge.
        </>
      ),
    },
    cards: {
      what: "Ten colour-coded cards, matching stickers, three monthly calendars and a user guide. Each card has 1–10 scales for difficulty and usefulness.",
      shots: [
        {
          src: "nt-v1-deck",
          alt: "Colour V.1 card designs, front and back: Exercise Regularly, Mindful Planning, Consistent Wake-Up and Find Your Noise, each with 1 to 10 scales for difficulty and usefulness",
        },
      ],
      side: <Calendar step={2} plain />,
      under: <StickerSheets />,
      sideWide: true,
      changes: [
        "Weekly boxes → month calendar with stickers",
        "Ratings for difficulty and usefulness",
        "Cards kept together on a ring",
      ],
      because: (
        <>
          <SourceChip kind="peer">Peers</SourceChip>: one undated week of boxes
          says little to a provider who sees you every few months.
        </>
      ),
    },
  },
  {
    id: "final",
    name: "Final: after Demo Day",
    when: "December 1",
    tech: {
      what: "Habit cards moved into the app, patients see the same Snapshot as their provider, and a Larger text switch was added.",
      shots: [
        {
          src: "final-card-page",
          alt: "Final app: Mindful Planning habit card with why it may help and tips",
          phone: true,
        },
        {
          src: "final-habit-cards",
          alt: "Final app: a habit card's 14-day sticker calendar with a face for each night",
          phone: true,
        },
        {
          src: "final-your-snapshot",
          alt: "Final app: the patient's own view of the Sleep Snapshot with Stop sharing",
          phone: true,
        },
      ],
      changes: [
        "One card for 14 days, compared with the 2 weeks before",
        "Patient's own Snapshot, PDF, approve & share",
        "Sleep quality never pre-filled",
      ],
      because: (
        <>
          <SourceChip kind="demoday">Demo Day</SourceChip>: 57 survey comments
          and reviewers' notes. <SourceChip kind="ta">TA</SourceChip>: let the
          patient rate sleep without a suggestion.
        </>
      ),
    },
    cards: {
      what: "After Demo Day: a star on the card and on its stickers, so colour is not the only cue, and a QR code on the user guide that links to the research behind the cards.",
      shots: [
        {
          src: "nt-card-star",
          alt: "Caffeine Cutoff card with a star symbol in the corner",
        },
      ],
      side: <Calendar step={2} />,
      changes: [
        "Symbols so colour is not the only cue",
        "QR code to evidence and instructions",
        "Lighter coloured sleep habit cards",
      ],
      because: (
        <>
          <SourceChip kind="demoday">Demo Day</SourceChip>: colour-blind users;
          “include a way to get more info”.
          <br />
          Better contrast makes the cards easier to read.
        </>
      ),
    },
  },
];

const STEP_LIST = STAGES.flatMap((st) =>
  (["tech", "cards"] as const).map((kind) => ({ st, kind })),
);

function Shots({
  shots,
  side,
  sideWide,
  under,
}: {
  shots: Shot[];
  side?: ReactNode;
  sideWide?: boolean;
  under?: ReactNode;
}) {
  const phones = shots.every((x) => x.phone);
  if (phones)
    return (
      <div
        className={cn(
          "mx-auto grid gap-3",
          shots.length >= 4
            ? "max-w-[31rem] grid-cols-4"
            : "max-w-[25rem] grid-cols-3",
        )}
      >
        {shots.map((x) => (
          <Phone key={x.src} src={img(x.src)} alt={x.alt} />
        ))}
      </div>
    );
  const [first, ...rest] = shots;
  if (side)
    return (
      <div
        className={cn(
          "grid items-center gap-4",
          sideWide ? "grid-cols-[1.25fr_1fr]" : "grid-cols-[0.8fr_1.2fr]",
        )}
      >
        <div className="space-y-3">
          <div className="overflow-hidden rounded-2xl bg-white ring-1 ring-border/60">
            <Zoomable
              src={img(first.src)}
              alt={first.alt}
              className="w-full object-contain"
            />
          </div>
          {under}
        </div>
        {side}
      </div>
    );
  if (rest.length && rest.every((x) => x.portrait))
    return (
      <div className="grid grid-cols-[1.1fr_1fr] items-center gap-3">
        <div className="overflow-hidden rounded-2xl ring-1 ring-border/60">
          <Zoomable
            src={img(first.src)}
            alt={first.alt}
            className="w-full object-cover"
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          {rest.map((x) => (
            <div key={x.src} className="overflow-hidden shadow-md">
              <Zoomable
                src={img(x.src)}
                alt={x.alt}
                className="w-full object-contain"
              />
            </div>
          ))}
        </div>
      </div>
    );
  return (
    <div
      className={cn(
        "grid gap-3",
        rest.length ? "grid-cols-[1.6fr_1fr]" : "grid-cols-1",
      )}
    >
      <div className="overflow-hidden rounded-2xl bg-white ring-1 ring-border/60">
        <Zoomable
          src={img(first.src)}
          alt={first.alt}
          className="aspect-[16/10] w-full object-contain"
        />
      </div>
      {rest.length > 0 && (
        <div className="grid gap-3">
          {rest.map((x) => (
            <div
              key={x.src}
              className="overflow-hidden rounded-2xl bg-white ring-1 ring-border/60"
            >
              <Zoomable
                src={img(x.src)}
                alt={x.alt}
                className={cn(
                  "w-full object-cover",
                  rest.length > 1 ? "aspect-[16/9]" : "aspect-[16/10]",
                )}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/** Six steps: V.0, V.1 and the final version, first the app, then the cards. */
export function Timeline({
  step = 0,
  go,
  todo,
}: {
  step?: number;
  go?: (i: number) => void;
  todo?: ReactNode;
}) {
  const { st, kind } = STEP_LIST[step];
  const lane = st[kind];
  return (
    <div className="rounded-3xl bg-card p-4 ring-1 ring-border/60 sm:p-6">
      {/* version rail: three versions, two solutions each */}
      <div
        className="grid grid-cols-3 gap-2"
        role="tablist"
        aria-label="Versions"
      >
        {STAGES.map((x, si) => (
          <div
            key={x.id}
            className={cn(
              "rounded-2xl p-2 text-center transition",
              x.id === st.id
                ? "bg-brand-soft ring-1 ring-brand/50"
                : "bg-surface-2",
            )}
          >
            <p
              className={cn(
                "text-sm font-bold",
                x.id !== st.id && "text-muted-foreground",
              )}
            >
              {x.name.split(":")[0]}
            </p>
            <p className="text-[0.7rem] text-muted-foreground">{x.when}</p>
            <div className="mt-1.5 flex justify-center gap-1.5">
              {(["tech", "cards"] as const).map((k, ki) => {
                const i = si * 2 + ki;
                const Icon = k === "tech" ? Smartphone : Layers;
                return (
                  <button
                    key={k}
                    role="tab"
                    aria-selected={i === step}
                    aria-label={`${x.name.split(":")[0]}, ${k === "tech" ? "app" : "cards"}`}
                    onClick={() => go?.(i)}
                    className={cn(
                      "flex size-7 items-center justify-center rounded-full transition",
                      i === step
                        ? "bg-primary text-primary-foreground dark:bg-brand dark:text-brand-foreground"
                        : i < step
                          ? "bg-primary/15 text-primary dark:bg-brand/20 dark:text-brand"
                          : "bg-card text-muted-foreground ring-1 ring-border",
                    )}
                  >
                    <Icon className="size-3.5" />
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div key={step} className="mt-5 animate-in fade-in duration-500">
        <p className="flex flex-wrap items-center gap-2 text-sm font-bold">
          <span className="flex items-center gap-1.5 rounded-full bg-primary px-3 py-1 text-primary-foreground dark:bg-brand dark:text-brand-foreground">
            {kind === "tech" ? (
              <Smartphone className="size-4" />
            ) : (
              <Layers className="size-4" />
            )}
            {kind === "tech" ? "SleepSnap app" : "Sleep Habit Cards"}
          </span>
          <span>
            {st.name.split(":")[0]} · {st.when}
          </span>
        </p>
        <p className="mt-3 text-lg leading-snug">{lane.what}</p>
        <div className="mt-4">
          <Shots shots={lane.shots} side={lane.side} sideWide={lane.sideWide} under={lane.under} />
        </div>
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          <div className="rounded-2xl border-l-4 border-brand bg-surface-2 px-4 py-3">
            <p className="text-[0.65rem] font-bold tracking-wider text-muted-foreground uppercase">
              What changed next
            </p>
            <ul className="mt-1.5 space-y-1.5 text-base leading-snug">
              {lane.changes.map((c) => (
                <li key={c} className="flex gap-1.5">
                  <ArrowRight className="mt-1 size-4 shrink-0 text-primary dark:text-brand" />{" "}
                  {c}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl border-l-4 border-lavender bg-surface-2 px-4 py-3">
            <p className="text-[0.65rem] font-bold tracking-wider text-muted-foreground uppercase">
              Why
            </p>
            <p className="mt-1.5 text-base leading-snug">{lane.because}</p>
          </div>
        </div>
        {st.id === "final" && kind === "cards" && todo}
      </div>
    </div>
  );
}

type Cut = { id: string; kind: "app" | "cards"; name: string; before: string; after: string; note: string; who?: string; afterNode?: ReactNode };

const CUTS: Cut[] = [
  { id: "story", kind: "app", name: "Story screen", before: "v1-story-before", after: "v1-story-after", note: "Seven hints became six small tiles with an icon and an example." },
  { id: "review", kind: "app", name: "Here's what I heard", before: "v1-review-before", after: "v1-review-after", note: "Seven rows became five; yellow dots became check marks; sleep quality became five faces." },
  { id: "habits", kind: "app", name: "Habits page", before: "v1-habits-before", after: "v1-habits-after", note: "“Usual day”, the “normal day” button and repeated labels were removed." },
  { id: "levels", kind: "cards", name: "One calendar", who: "Peer testing", before: "nt-v0-card-front", after: "nt-calendar-month", note: "Before, every card had its own weekly checklist and a level. Now there is one monthly calendar for all habits: each habit has its own sticker colour and shape, so you see every habit and every day in one place.", afterNode: <Calendar step={4} /> },
  { id: "back", kind: "cards", name: "How to do it", who: "Peer testing", before: "nt-v0-card-back", after: "deck/caffeine-back", note: "The back now shows how to fit the habit into your day: why it helps, what to watch out for, and a tip that links it to something you already do, instead of the unclear “Habit Stack” label." },
  { id: "guide", kind: "cards", name: "More information", who: "Demo Day", before: "nt-guide", after: "nt-guide-qr", note: "A QR code on the user guide now links to more information and the research behind the cards." },
];

/** App screens first (steps 0–2), then the cards (steps 3–6). */
export function TextCuts({ step = 0, go }: { step?: number; go?: (i: number) => void }) {
  const c = CUTS[step];
  const pill = (on: boolean) =>
    cn("rounded-full px-3 py-1.5 text-sm font-semibold transition", on ? "bg-primary text-primary-foreground dark:bg-brand dark:text-brand-foreground" : "bg-card ring-1 ring-border hover:ring-primary");
  return (
    <div className="rounded-3xl bg-surface-2 p-4 ring-1 ring-border/60 sm:p-6">
      <div className="space-y-2">
        {(["app", "cards"] as const).map((k) => (
          <div key={k} className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label={k === "app" ? "App screens" : "Card changes"}>
            <span className={cn("flex w-full shrink-0 items-center gap-1.5 text-sm font-bold sm:w-36", c.kind !== k && "text-muted-foreground")}>
              {k === "app" ? <Smartphone className="size-4" /> : <Layers className="size-4" />}
              {k === "app" ? "SleepSnap app" : "Sleep Habit Cards"}
            </span>
            {CUTS.map((x, i) =>
              x.kind === k ? (
                <button key={x.id} role="tab" aria-selected={i === step} onClick={() => go?.(i)} className={pill(i === step)}>
                  {x.name}
                </button>
              ) : null,
            )}
          </div>
        ))}
      </div>
      <div key={c.id} className="mt-6 grid grid-cols-2 items-start gap-4 animate-in fade-in duration-500 sm:gap-10">
        {(["before", "after"] as const).map((k) => (
          <div key={k} className={cn("mx-auto w-full", c.kind === "app" ? "max-w-60" : k === "after" && c.afterNode ? "max-w-80" : "max-w-64")}>
            <p className={cn("mb-3 text-center text-base font-bold uppercase", k === "after" ? "text-good" : "text-muted-foreground")}>{k === "before" ? "Before" : "After"}</p>
            {c.kind === "app" ? (
              <Phone key={c[k]} src={img(c[k])} alt={`${c.name}, ${k} peer testing`} />
            ) : k === "after" && c.afterNode ? (
              c.afterNode
            ) : (
              <div className="overflow-hidden shadow-lg">
                <Zoomable src={img(c[k])} alt={`${c.name} on the habit cards, ${k} the change`} className="w-full object-contain" />
              </div>
            )}
          </div>
        ))}
      </div>
      <p className="mt-5 text-center text-base">
        {c.who && <span className="mr-2 rounded-full bg-card px-2.5 py-0.5 text-xs font-bold ring-1 ring-border">{c.who}</span>}
        {c.note}
      </p>
    </div>
  );
}
