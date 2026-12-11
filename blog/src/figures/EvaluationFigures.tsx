import { Fragment, useEffect, useMemo, useState, type ReactNode } from "react";
import { Check, ChevronDown, CircleDot, GraduationCap, ImageIcon, Megaphone, Users, type LucideIcon } from "lucide-react";
import { MoonMark } from "@/components/blog/chrome";
import { cn } from "@/lib/utils";
import { solid, SOURCE_TONE } from "@/components/blog/palette";
import { FigRef, img, SourceChip, Todo, Zoomable } from "@/components/blog/primitives";
import { Phone } from "@/components/blog/PhoneFrame";

type Speaker = "peer" | "ta" | "demo" | "partner";
// Same colour per source as the source chips (SOURCE_TONE).
const SPEAKER: Record<Speaker, { name: string; icon: LucideIcon; tone: string }> = {
  peer: { name: "Classmate", icon: Users, tone: solid(SOURCE_TONE.peer) },
  ta: { name: "Teaching assistant", icon: GraduationCap, tone: solid(SOURCE_TONE.ta) },
  demo: { name: "Demo Day visitor", icon: Megaphone, tone: solid(SOURCE_TONE.demoday) },
  partner: { name: "Community partner", icon: Users, tone: solid(SOURCE_TONE.partner) },
};
type Line = { who: Speaker; said: string; good?: boolean; reply?: string; open?: boolean };

const THREADS: { title: string; lines: Line[] }[] = [
  {
    title: "Peer testing",
    lines: [
      { who: "peer", said: "Speaking is easier than typing in the morning.", good: true },
      { who: "peer", said: "It's good that I can type instead when I'm in public or somewhere quiet.", good: true },
      { who: "peer", said: "I like the practical tips and the reasons why each habit helps.", good: true },
      { who: "peer", said: "Where do I log melatonin?", reply: "A clearly labelled Medication section." },
      { who: "peer", said: "There's too much to read.", reply: "Much less text; three pages became two." },
      { who: "peer", said: "A level like “Beginner” won’t fit everyone; what is hard is personal.", reply: "Levels removed; patients rate difficulty and usefulness themselves." },
      { who: "peer", said: "Some card titles don't match the advice on the card.", reply: "Clearer card titles." },
    ],
  },
  {
    title: "Our teaching assistant",
    lines: [
      { who: "ta", said: "“Was yesterday different from usual?” is hard to answer first thing in the morning.", reply: "Question removed. Patients just tap what happened." },
      { who: "ta", said: "Let the patient rate their sleep without the app suggesting it.", reply: "Sleep quality is never pre-filled." },
    ],
  },
  {
    title: "Demo Day",
    lines: [
      { who: "demo", said: "I like that patients check every AI answer.", good: true },
      { who: "demo", said: "Can the patient see the summary too?", reply: "“Your Sleep Snapshot”: exactly what the provider sees." },
      { who: "demo", said: "The text is small for older adults.", reply: "A Larger text switch." },
      { who: "demo", said: "The cards rely on colour alone.", reply: "A star on the card and its stickers." },
      { who: "demo", said: "Some prefer the weekly checklist, others the calendar and stickers.", reply: "We kept the calendar, with rating scales on the front of the cards." },
      { who: "demo", said: "How do the cards help the doctor?", reply: "The patient brings the calendar, so the provider sees their habits." },
    ],
  },
];

function Bubble({ line }: { line: Line }) {
  const sp = SPEAKER[line.who];
  return (
    <li className="space-y-1 animate-in fade-in slide-in-from-bottom-1 duration-500">
      <div className="flex items-end gap-2.5">
        <span className={cn("flex size-9 shrink-0 items-center justify-center rounded-full", sp.tone)} title={sp.name}>
          <sp.icon className="size-4" />
        </span>
        <div className="max-w-[85%] rounded-2xl rounded-bl-md bg-surface-2 px-4 py-2 ring-1 ring-border/60">
          <p className="text-[0.7rem] font-bold tracking-wide text-muted-foreground uppercase">{sp.name}</p>
          <p className="text-base leading-snug">
            {line.said} {line.good && <Check className="ml-0.5 inline size-4 text-good" />}
          </p>
        </div>
      </div>
      {line.reply && (
        <div className="flex items-end justify-end gap-2.5">
          <div className={cn("max-w-[80%] rounded-2xl rounded-br-md px-4 py-2", line.open ? "bg-warn text-warn-foreground" : "bg-primary text-primary-foreground dark:bg-brand dark:text-brand-foreground")}>
            <p className="text-[0.7rem] font-bold tracking-wide uppercase opacity-75">{line.open ? "Not solved yet" : "What we changed"}</p>
            <p className="text-base leading-snug font-semibold">{line.reply}</p>
          </div>
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-night">
            {line.open ? <CircleDot className="size-4 text-brand" /> : <MoonMark className="size-5" />}
          </span>
        </div>
      )}
    </li>
  );
}

/** step 0: who tried it · 1–3: one conversation per group of testers. */
export function TestingStory({ step = 0, go }: { step?: number; go?: (i: number) => void }) {
  return (
    <div className="rounded-3xl bg-card p-4 ring-1 ring-border/60 sm:p-6">
      <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Testers">
        {["Who tried it", ...THREADS.map((t) => t.title)].map((t, i) => (
          <button key={t} role="tab" aria-selected={i === step} onClick={() => go?.(i)} className={cn("rounded-full px-4 py-2 text-sm font-semibold transition", i === step ? "bg-primary text-primary-foreground dark:bg-brand dark:text-brand-foreground" : "bg-surface-2 text-muted-foreground ring-1 ring-border/60")}>
            {t}
          </button>
        ))}
      </div>
      <div key={step} className="mt-5 min-h-[24rem]">
        {step === 0 ? (
          <div className="grid gap-4 animate-in fade-in duration-500 sm:grid-cols-[1fr_1fr]">
            <ul className="space-y-3">
              {[
                { sp: SPEAKER.peer, label: "Classmates", how: "Tried each version with no instructions (a cognitive walkthrough), over several rounds." },
                { sp: SPEAKER.ta, label: "Our teaching assistant", how: "Commented on our notebook every week." },
                { sp: SPEAKER.demo, label: "Demo Day visitors", how: "Instructors, community partners and classmates tried both solutions and left written comments." },
              ].map((x) => (
                <li key={x.sp.name} className="flex gap-3 rounded-2xl bg-surface-2 p-3.5 ring-1 ring-border/60">
                  <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-full", x.sp.tone)}>
                    <x.sp.icon className="size-5" />
                  </span>
                  <span>
                    <span className="block text-base font-bold">{x.label}</span>
                    <span className="text-sm leading-snug text-muted-foreground">{x.how}</span>
                  </span>
                </li>
              ))}
            </ul>
            <figure className="overflow-hidden rounded-2xl bg-surface-2 ring-1 ring-border/60">
              <Zoomable src={img("poster-demo-day")} alt="Our Demo Day poster: the problem, how we learned, the design journey, both solutions, key insights and next steps" className="w-full object-contain" />
              <figcaption className="px-3 py-2 text-sm font-semibold">Our Demo Day poster (select to enlarge)</figcaption>
            </figure>
          </div>
        ) : (
          <ul className="space-y-2">
            {THREADS[step - 1].lines.map((l) => (
              <Bubble key={l.said} line={l} />
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

type Source = "peer" | "demoday" | "partner" | "ta";
type Status = "Changed" | "Already in place" | "Decided" | "Planned" | "Not changed" | "Open" | "To decide";
type Row = {
  said: string;
  who: string;
  source: Source;
  sol: "App" | "Cards";
  status: Status;
  did: ReactNode;
  before?: string;
  after?: string;
  phone?: boolean;
};

const SOURCE_LABEL: Record<Source, string> = { peer: "Peer testing", demoday: "Demo Day", partner: "Community partner", ta: "TA" };

// Every row is from our notes, the Demo Day survey export or the TA's comments; see the change log in our notebook.
const ROWS: Row[] = [
  { said: "Typing helps in public spaces or quiet environments", who: "Classmates", source: "peer", sol: "App", status: "Already in place", did: "Patients can type or speak their story; both options stay." },
  { said: "Where do I log melatonin?", who: "Classmates, 3 test rounds", source: "peer", sol: "App", status: "Changed", did: "A clearly labelled Medication section." },
  { said: "Too much text, too many steps", who: "Classmates, 3 test rounds", source: "peer", sol: "App", status: "Changed", did: <>Much less text in the check-in; three pages became two (<FigRef id="textcuts" />).</> },
  { said: "Didn't notice the note for the provider", who: "Classmates, 3 test rounds", source: "peer", sol: "App", status: "Changed", did: "The note moved to the end of the check-in, where the headache now shows up." },
  { said: "I'd forget to log every morning", who: "Classmates, 3 test rounds", source: "peer", sol: "App", status: "Changed", did: "Morning reminder, home-screen widget, a streak that forgives one missed morning, badges.", before: "v1-saved-before", after: "v1-saved-after", phone: true },
  { said: "“Was yesterday different from usual?” is hard to answer and adds cognitive load", who: "Teaching assistant", source: "ta", sol: "App", status: "Changed", did: "Question removed. Patients tap what happened; after five nights with and five without a habit, the app compares them." },
  { said: "Let the user score sleep quality without the app suggesting it", who: "Teaching assistant", source: "ta", sol: "App", status: "Changed", did: "Sleep quality is never pre-filled; the patient always picks the face.", before: "final-review-before", after: "final-review-after", phone: true },
  { said: "Integrate the habit cards into the app; a digital calendar", who: "Demo Day visitors (4 comments) and reviewers", source: "demoday", sol: "App", status: "Changed", did: "One card for 14 days inside the app, with a sticker calendar and a comparison with the 2 weeks before.", before: "final-extras-before", after: "final-extras-after", phone: true },
  { said: "Make the provider summary available to the patient", who: "Demo Day visitors (4 comments)", source: "demoday", sol: "App", status: "Changed", did: "“Your Sleep Snapshot”: exactly what the provider sees, as a PDF, shared only after Approve & share.", before: "final-home-before", after: "final-your-snapshot", phone: true },
  { said: "Bigger text; older adults may struggle", who: "Demo Day visitors (3 comments)", source: "demoday", sol: "App", status: "Changed", did: "A Larger text switch makes every patient screen bigger.", before: "final-text-standard", after: "final-text-large", phone: true },
  { said: "“The report for the doctor looks a bit too busy”", who: "Demo Day visitor", source: "demoday", sol: "App", status: "Not changed", did: "Kept to one page: other visitors valued the detail. It needs testing with real providers." },
  { said: "A procedure for AI hallucinations; privacy, since the AI is a third party", who: "Demo Day visitors and reviewers", source: "demoday", sol: "App", status: "Already in place", did: "Self-hosted model, not a third-party service; code checks; the patient confirms every answer." },
  { said: "How do I connect my smartwatch? Apple Health?", who: "Demo Day reviewers and a visitor", source: "demoday", sol: "App", status: "Planned", did: "Needs a native iPhone app. Until then the app works fully without a watch." },
  { said: "Patients in a rush may confirm without checking", who: "Demo Day reviewer", source: "demoday", sol: "App", status: "Open", did: "Not solved yet: approximate answers need a ✓ each, but a rushed patient can still tap through." },
  { said: "Don't overwhelm providers with data; keep the summary short", who: "Ontario Health Team representative", source: "partner", sol: "App", status: "Changed", did: "A one-page Snapshot with red flags first; patients can see it too." },
  { said: "Once got an AI action plan from appointment audio that was scattered and couldn't be corrected", who: "Patient partner", source: "partner", sol: "App", status: "Changed", did: "The AI only sorts words into diary fields; the patient checks each one." },
  { said: "Practical tips and explanations of why each habit helps are useful", who: "Classmates", source: "peer", sol: "Cards", status: "Already in place", did: "Kept on every card." },
  { said: "A fixed level like “Beginner” may not fit each person’s needs", who: "Classmates", source: "peer", sol: "Cards", status: "Changed", did: "Beginner, intermediate and pro levels removed. Difficulty and usefulness rating scales on the front let patients rate each habit from their own experience instead of having its difficulty set for them." },
  { said: "Some card titles don't reflect the recommendations on the card", who: "Classmates", source: "peer", sol: "Cards", status: "Changed", did: "Titles modified to make them clearer." },
  { said: "One undated week of boxes is too limited", who: "Classmates", source: "peer", sol: "Cards", status: "Changed", did: "Three monthly calendars with matching coloured stickers." },
  { said: "Some people won't know how to use the cards; “white noise” is unclear", who: "Classmates", source: "peer", sol: "Cards", status: "Changed", did: "A user guide with a disclaimer; concrete examples like a fan instead of jargon." },
  { said: "Cards rely heavily on colour: an issue for colour-blind users", who: "Demo Day visitor; TA (contrast)", source: "demoday", sol: "Cards", status: "Changed", did: "A star on the card and on its stickers, so colour is not the only cue.", before: "nt-card-before", after: "nt-card-star" },
  { said: "Include a way to get more info", who: "Demo Day visitors", source: "demoday", sol: "Cards", status: "Changed", did: "A QR code on the user guide links to the research behind the cards.", before: "nt-guide", after: "nt-guide-qr" },
  { said: "Mixed views: some preferred the original weekly checklist, others the calendar and stickers", who: "Demo Day visitors (3 comments); TA", source: "demoday", sol: "Cards", status: "Decided", did: "We kept the calendar in our main prototype, with difficulty and usefulness rating scales on the front of the cards: earlier testers found the weekly checklist confusing, and one calendar shows every habit. The TA had suggested offering both." },
  { said: "How do the cards help the doctor? Who pays for them?", who: "Demo Day visitors and reviewers", source: "demoday", sol: "Cards", status: "Decided", did: "The calendar and the rated cards help the provider understand the patient's habits. For a pilot, providers would get the cards for free to hand out to their patients." },
];

const STATUS_TONE: Record<Status, string> = {
  Changed: "bg-good/15 text-good",
  "Already in place": "bg-primary/10 text-primary dark:bg-brand/15 dark:text-brand",
  Decided: "bg-good/15 text-good",
  Planned: "bg-muted text-muted-foreground",
  "Not changed": "bg-warn text-warn-foreground",
  Open: "bg-warn text-warn-foreground",
  "To decide": "bg-todo text-white dark:text-night",
};

export function FeedbackTable({ step = 0, go }: { step?: number; go?: (i: number) => void }) {
  const sol: "App" | "Cards" = step === 0 ? "App" : "Cards";
  const [state, setState] = useState<"all" | "done" | "open">("all");
  const [open, setOpen] = useState<number | null>(null);
  const [all, setAll] = useState(false);
  useEffect(() => {
    setAll(false);
    setOpen(null);
  }, [sol]);
  const isDone = (r: Row) => r.status === "Changed" || r.status === "Already in place" || r.status === "Decided";
  const rows = useMemo(
    () => ROWS.map((r, i) => ({ ...r, i })).filter((r) => r.sol === sol && (state === "all" || (state === "done") === isDone(r))),
    [sol, state],
  );
  const count = (k: "App" | "Cards") => ROWS.filter((r) => r.sol === k).length;
  const shown = all ? rows : rows.slice(0, 4);
  return (
    <div className="rounded-3xl bg-surface-2 p-3 ring-1 ring-border/60 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1 rounded-full bg-muted p-1">
          {(["App", "Cards"] as const).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => (go?.(k === "App" ? 0 : 1), setAll(false), setOpen(null))}
              className={cn("rounded-full px-4 py-2 text-base font-semibold transition", sol === k ? "bg-primary text-primary-foreground dark:bg-brand dark:text-brand-foreground" : "text-muted-foreground")}
            >
              {k === "App" ? "SleepSnap app" : "Sleep Habit Cards"} <span className="opacity-70">· {count(k)}</span>
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-1.5">
          {([["all", "All"], ["done", "Changed"], ["open", "Still open"]] as const).map(([k, label]) => (
            <button
              key={k}
              type="button"
              onClick={() => (setState(k), setAll(false))}
              className={cn("rounded-full px-3.5 py-1.5 text-sm font-semibold transition", state === k ? "bg-card text-foreground shadow ring-2 ring-brand" : "bg-card text-muted-foreground ring-1 ring-border")}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <ul key={sol} className="mt-4 grid max-h-[44vh] gap-3 overflow-y-auto overscroll-contain pr-1 animate-in fade-in md:grid-cols-2">
        {shown.map((r) => {
          const has = !!r.before;
          const isOpen = open === r.i;
          return (
            <li key={r.i} className={cn("flex flex-col rounded-2xl bg-card p-4 ring-1 ring-border/60", isOpen && "md:col-span-2")}>
              <div className="flex flex-wrap items-center gap-1.5">
                <SourceChip kind={r.source}>{SOURCE_LABEL[r.source]}</SourceChip>
                <span className="text-xs text-muted-foreground">{r.who}</span>
              </div>
              <p className="mt-2 text-lg leading-snug font-bold">{r.said}</p>
              <div className={cn("mt-3 rounded-xl border-l-4 px-3.5 py-2.5", isDone(r) ? "border-good bg-good/8" : "border-warn-strong bg-warn")}>
                <span className={cn("inline-flex rounded-full px-2 py-0.5 text-xs font-bold", STATUS_TONE[r.status])}>{r.status}</span>
                <p className="mt-1.5 text-base leading-snug">{r.did}</p>
              </div>
              {has && (
                <button type="button" onClick={() => setOpen(isOpen ? null : r.i)} className="mt-3 inline-flex items-center gap-1.5 self-start rounded-full bg-surface-2 px-3 py-1.5 text-sm font-semibold text-primary ring-1 ring-border hover:ring-primary dark:text-brand">
                  <ImageIcon className="size-4" /> {isOpen ? "Hide" : "See"} before and after <ChevronDown className={cn("size-4 transition", isOpen && "rotate-180")} />
                </button>
              )}
              {isOpen && (
                <div className="mx-auto mt-4 grid w-full max-w-md grid-cols-2 gap-4 animate-in fade-in">
                  {[r.before!, r.after!].map((src, k) => (
                    <div key={src}>
                      <p className={cn("mb-2 text-center text-sm font-bold uppercase", k === 1 ? "text-good" : "text-muted-foreground")}>{k === 0 ? "Before" : "After"}</p>
                      {r.phone ? <Phone src={img(src)} alt={`${k === 0 ? "Before" : "After"}: ${r.said}`} /> : <Zoomable src={img(src)} alt={k === 0 ? "Before" : "After"} className="rounded-xl" />}
                    </div>
                  ))}
                </div>
              )}
            </li>
          );
        })}
      </ul>
      {rows.length > 4 && (
        <button type="button" onClick={() => setAll((x) => !x)} className="mx-auto mt-4 block rounded-full bg-card px-5 py-2 text-base font-semibold ring-1 ring-border hover:ring-primary">
          {all ? "Show fewer" : `Show all ${rows.length}`}
        </button>
      )}
      <p className="mt-3 text-center text-sm text-muted-foreground">Quotation marks mark verbatim comments; the rest are paraphrased.</p>
    </div>
  );
}

type Goal = { goal: string; from: string; now: string; status: "Met" | "Built" | "Next step" | "To edit" };

const GOALS: Goal[] = [
  { goal: "Visits based on months of nights, not memory", from: "Problem statement", now: "A one-minute morning check-in builds a standard sleep diary, night by night.", status: "Built" },
  { goal: "A clear picture the provider can read quickly", from: "Problem statement", now: "A one-page Sleep Snapshot, every number calculated by code.", status: "Built" },
  { goal: "Patients see which habits affect their sleep", from: "Patient statement", now: "Habit cards on paper and in the app; the app compares nights with and without a habit.", status: "Built" },
  { goal: "Keep patients' health data safe", from: "Team contract", now: "Self-hosted model, sharing only after approval. Not yet hosted in Canada or reviewed under PHIPA.", status: "Next step" },
];

const GOAL_TONE = { Met: "bg-good/15 text-good", Built: "bg-good/15 text-good", "Next step": "bg-warn text-warn-foreground", "To edit": "bg-todo text-white dark:text-night" };
const GOAL_WHY: Record<string, string> = {
  "Visits based on months of nights, not memory": "Nobody has used it for months, so we don't know if people keep logging.",
  "A clear picture the provider can read quickly": "Not yet tested with real primary care providers.",
  "Patients see which habits affect their sleep": "Comparisons are “linked, not proof”, and the effect on sleep is unmeasured.",
  "Keep patients' health data safe": "Designed, but the legal and hosting work is still ahead.",
};

export function GoalsTable() {
  return (
    <div className="overflow-hidden rounded-3xl ring-1 ring-border/60">
      <table className="w-full border-collapse text-left text-sm">
        <thead className="bg-surface-2 text-xs text-muted-foreground uppercase">
          <tr>
            <th className="p-3 font-bold">Goal at the start</th>
            <th className="p-3 font-bold">Where we ended</th>
            <th className="p-3 font-bold">Verdict</th>
          </tr>
        </thead>
        <tbody>
          {GOALS.map((g) => (
            <tr key={g.goal} className="border-t border-border/60 bg-card align-top">
              <td className="p-3">
                <p className="font-semibold">{g.goal}</p>
                <p className="text-xs text-muted-foreground">from our {g.from.toLowerCase()}</p>
              </td>
              <td className="p-3 leading-snug">
                {g.now}
                {g.status === "To edit" && (
                  <Todo block who="non-tech team">
                    Judge the cards honestly: was anything tested over weeks, and what is still missing?
                  </Todo>
                )}
              </td>
              <td className="p-3">
                <span className={cn("inline-flex rounded-full px-2.5 py-0.5 text-xs font-bold whitespace-nowrap", GOAL_TONE[g.status])}>{g.status}</span>
                {GOAL_WHY[g.goal] && <p className="mt-1 text-xs leading-snug text-muted-foreground">{GOAL_WHY[g.goal]}</p>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Table 2 as a scorecard: one goal per scroll step, with where we ended and an honest verdict. */
export function GoalsScorecard({ step = 0, go, todo }: { step?: number; go?: (i: number) => void; todo?: ReactNode }) {
  const g = GOALS[step];
  return (
    <div className="grid gap-4 rounded-3xl bg-card p-4 ring-1 ring-border/60 sm:p-6 md:grid-cols-[0.9fr_1.1fr]">
      <ol className="space-y-2" role="tablist" aria-label="Goals">
        {GOALS.map((x, i) => (
          <li key={x.goal}>
            <button
              type="button"
              role="tab"
              aria-selected={i === step}
              onClick={() => go?.(i)}
              className={cn("flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left ring-1 transition", i === step ? "bg-brand-soft ring-brand" : "bg-surface-2 ring-border/60 hover:ring-primary")}
            >
              <span className={cn("flex size-7 shrink-0 items-center justify-center rounded-full text-sm font-bold", i === step ? "bg-primary text-primary-foreground dark:bg-brand dark:text-brand-foreground" : "bg-card text-muted-foreground ring-1 ring-border")}>{i + 1}</span>
              <span className="flex-1 text-sm leading-snug font-semibold">{x.goal}</span>
              <span className={cn("shrink-0 rounded-full px-2 py-0.5 text-[0.7rem] font-bold", GOAL_TONE[x.status])}>{x.status}</span>
            </button>
          </li>
        ))}
      </ol>
      <div key={step} className="flex flex-col gap-3 animate-in fade-in duration-500">
        <div className="rounded-2xl bg-surface-2 p-4">
          <p className="text-xs font-bold tracking-wider text-muted-foreground uppercase">Goal at the start · from our {g.from.toLowerCase()}</p>
          <p className="mt-1 text-xl leading-snug font-bold">{g.goal}</p>
        </div>
        <div className="rounded-2xl border-l-4 border-lavender bg-surface-2 p-4">
          <p className="text-xs font-bold tracking-wider text-muted-foreground uppercase">Where we ended</p>
          <p className="mt-1 text-base leading-snug">{g.now}</p>
        </div>
        <div className="rounded-2xl border-l-4 border-brand bg-brand-soft p-4">
          <p className="flex items-center gap-2 text-xs font-bold tracking-wider text-muted-foreground uppercase">
            Where it stands <span className={cn("rounded-full px-2.5 py-0.5 text-sm normal-case tracking-normal", GOAL_TONE[g.status])}>{g.status}</span>
          </p>
          {GOAL_WHY[g.goal] && <p className="mt-1.5 text-base leading-snug font-semibold">{GOAL_WHY[g.goal]}</p>}
          {g.status === "To edit" && todo}
        </div>
      </div>
    </div>
  );
}
