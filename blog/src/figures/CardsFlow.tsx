import { BookOpen, CalendarDays, Check, CircleHelp, Layers, RefreshCw, Sticker, Stethoscope, Star, X, Triangle, Diamond } from "lucide-react";
import { cn } from "@/lib/utils";
import { img, Zoomable } from "@/components/blog/primitives";

/**
 * How the final Sleep Habit Cards are used, one step per scroll step.
 * Card texts are copied from the final deck ("Sleep Habit Cards – Low-Fidelity Designs"); the calendar and the
 * ratings are an illustrative month, not a real patient.
 */
type Card = {
  id: string;
  title: string;
  habit: string;
  bg: string;
  ink: string;
  why: string;
  tips: string[];
  symbol?: boolean;
};

export const DECK: Card[] = [
  {
    id: "caffeine",
    title: "Caffeine Cutoff",
    habit: "No coffee, black/green tea, or energy drinks after 2:00 pm",
    bg: "#ec8f87",
    ink: "#1b1530",
    symbol: true,
    why: "Caffeine stays in the body for many hours and can prevent sleep.",
    tips: [
      "Watch out! Caffeine may be hidden in cola, chocolate and pre-workout supplements.",
      "After eating lunch, make a cup of herbal tea.",
    ],
  },
  {
    id: "sunlight",
    title: "Sunlight Start",
    habit: "Spend 10–15 minutes outside in natural light after waking up",
    bg: "#f6d466",
    ink: "#1b1530",
    why: "Morning light regulates your internal body clock.",
    tips: [],
  },
  {
    id: "winddown",
    title: "Work Wind Down",
    habit: "Stop working 1–2 hours before your planned bedtime",
    bg: "#f5a663",
    ink: "#1b1530",
    why: "",
    tips: [],
  },
  {
    id: "prep",
    title: "Prep Tonight",
    habit: "Prepare breakfast/lunch the night before",
    bg: "#93e2b4",
    ink: "#1b1530",
    why: "",
    tips: [],
  },
  {
    id: "blue",
    title: "Block Blue Light",
    habit: "Put your electronics away 30–60 minutes before sleeping",
    bg: "#86a9f5",
    ink: "#1b1530",
    why: "Blue light suppresses melatonin, the hormone that tells the brain to sleep.",
    tips: [
      "After your night routine, before getting into bed, put your phone out of arm's reach.",
      "Read a physical book or write in a journal instead.",
    ],
  },
  {
    id: "exercise",
    title: "Exercise Regularly",
    habit: "Try 30 minutes of moderate exercise daily",
    bg: "#c98fe6",
    ink: "#1b1530",
    why: "",
    tips: [],
  },
  {
    id: "planning",
    title: "Mindful Planning",
    habit: "Write 2–3 things you want to accomplish tomorrow",
    bg: "#cdd0d8",
    ink: "#1b1530",
    why: "",
    tips: [],
  },
  {
    id: "eat",
    title: "Eat Early",
    habit: "Avoid large meals 3 hours before bedtime",
    bg: "#47474d",
    ink: "#ffffff",
    why: "",
    tips: [],
  },
  {
    id: "wake",
    title: "Consistent Wake-Up",
    habit: "Wake up at the same time every day",
    bg: "#f4b8d9",
    ink: "#1b1530",
    why: "Helps your body develop a predictable routine, making it easier to fall asleep at night.",
    tips: [],
  },
  {
    id: "noise",
    title: "Find Your Noise",
    habit: "Use a soothing sound or no sound at all",
    bg: "#ffffff",
    ink: "#1b1530",
    why: "",
    tips: [],
  },
];
const card = (id: string) => DECK.find((c) => c.id === id)!;

export const FLOW = [
  { short: "Start small", icon: Layers },
  { short: "Read and learn", icon: BookOpen },
  { short: "Add a sticker", icon: Sticker },
  { short: "Rate each week", icon: Check },
  { short: "Adjust", icon: RefreshCw },
  { short: "At the visit", icon: Stethoscope },
];

/** A card from the final deck (exported from "Sleep Habit Cards – Low-Fidelity Designs"). Caffeine Cutoff uses the
 * post-Demo-Day version with the star symbol. */
function Front({ c, className }: { c: Card; rate?: [number, number]; className?: string }) {
  const src = c.symbol ? img("nt-card-star") : img(`deck/${c.id}-front`);
  return <img src={src} alt={`${c.title} card, front: ${c.habit}`} className={cn("aspect-[660/782] w-full rounded-lg object-cover shadow-lg", className)} loading="lazy" />;
}

function Back({ c }: { c: Card }) {
  return (
    <div className="overflow-hidden rounded-lg shadow-lg">
      <Zoomable src={img(`deck/${c.id}-back`)} alt={`${c.title} card, back: why it is helpful and tips`} className="aspect-[660/782] w-full object-cover" />
    </div>
  );
}

// A shape on each sticker, so colour is never the only cue. The star is on the real Caffeine Cutoff card;
// the triangle and diamond show how the other cards could follow.
const MARK: Record<string, { icon: typeof Star; name: string; colour: string }> = {
  caffeine: { icon: Star, name: "star", colour: "red" },
  blue: { icon: Triangle, name: "triangle", colour: "blue" },
  wake: { icon: Diamond, name: "diamond", colour: "pink" },
};

function StickerDot({ c, size = "size-full", plain }: { c: Card; size?: string; plain?: boolean }) {
  return (
    <span
      className={cn(
        "flex items-center justify-center rounded-full shadow-sm ring-1 ring-black/25",
        size,
      )}
      style={{ background: c.bg, color: c.ink }}
    >
      {!plain && MARK[c.id] && (() => { const M = MARK[c.id].icon; return <M className="size-[55%] fill-current" />; })()}
    </span>
  );
}

// An illustrative month: Caffeine Cutoff on most days, Block Blue Light on some, Consistent Wake-Up added in week 3.
const CAFF = "1101111 1111011 1111111 1011111 11";
const BLUE = "0110100 1011010 0110110 1101101 01";
const WAKE = "0000000 0000000 1111011 1111111 11";
const days = (s: string) =>
  s
    .replace(/ /g, "")
    .split("")
    .map((x) => x === "1");

export function Calendar({ step, plain }: { step: number; plain?: boolean }) {
  const caff = days(CAFF);
  const blue = days(BLUE);
  const wake = days(WAKE);
  const shown = step >= 2;
  return (
    <div className="rounded-2xl bg-white p-3 text-night shadow-lg ring-1 ring-border sm:p-4">
      <p className="flex items-center justify-between text-sm font-bold">
        <span className="flex items-center gap-1.5">
          <CalendarDays className="size-4" /> Month 1
        </span>
        <span className="text-xs font-semibold text-night/50">example</span>
      </p>
      <div className="mt-2 grid grid-cols-7 gap-1 text-center text-[0.65rem] font-bold text-night/50">
        {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
          <span key={i}>{d}</span>
        ))}
      </div>
      <div className="mt-1 grid grid-cols-7 gap-1">
        {Array.from({ length: 30 }, (_, i) => {
          const week = Math.floor(i / 7);
          const rated = step === 3 && (i + 1) % 7 === 0;
          return (
            <div
              key={i}
              className={cn(
                "relative aspect-square rounded-md bg-night/[0.04] p-0.5 ring-1 ring-night/10",
                step === 3 && week === 0 && "bg-brand-soft ring-brand",
              )}
            >
              <span className="absolute top-0.5 left-1 text-[0.55rem] text-night/40">
                {i + 1}
              </span>
              <div className="flex h-full flex-wrap content-end justify-end gap-[2px]">
                {[
                  [caff[i], card("caffeine")],
                  [blue[i], card("blue")],
                  [step >= 4 && wake[i], card("wake")],
                ].map(([on, c], k) =>
                  on ? (
                    <span
                      key={k}
                      className={cn(
                        "size-[38%] transition-all duration-500",
                        shown ? "scale-100 opacity-100" : "scale-0 opacity-0",
                      )}
                      style={{
                        transitionDelay:
                          shown && step === 2
                            ? `${i * 35}ms`
                            : step === 4 && k === 2
                              ? `${(i - 14) * 50}ms`
                              : "0ms",
                      }}
                    >
                      <StickerDot c={c as Card} plain={plain} />
                    </span>
                  ) : null,
                )}
              </div>
              {rated && (
                <span className="absolute inset-0 rounded-md ring-2 ring-primary" />
              )}
            </div>
          );
        })}
      </div>
      <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-[0.7rem] font-semibold">
        {[
          card("caffeine"),
          card("blue"),
          ...(step >= 4 ? [card("wake")] : []),
        ].map((c) => (
          <span key={c.id} className="flex items-center gap-1">
            <StickerDot c={c} size="size-3.5" plain={plain} /> {c.title}
          </span>
        ))}
      </div>
    </div>
  );
}

const PILES = [
  {
    k: "Helped",
    icon: Check,
    tone: "bg-good/15 text-good ring-good/30",
    cards: ["caffeine", "wake"],
  },
  {
    k: "Didn't help",
    icon: X,
    tone: "bg-rose-500/10 text-rose-700 ring-rose-500/25 dark:text-rose-300",
    cards: ["blue"],
  },
  {
    k: "Not tried yet",
    icon: CircleHelp,
    tone: "bg-surface-2 text-muted-foreground ring-border",
    cards: ["sunlight", "exercise"],
  },
];

/** step 0 start small · 1 read and learn · 2 add a sticker · 3 rate each week · 4 adjust · 5 at the visit. */
export function CardsFlow({
  step = 0,
  go,
}: {
  step?: number;
  go?: (i: number) => void;
}) {
  const caff = card("caffeine");
  const blue = card("blue");
  return (
    <div className="overflow-hidden rounded-3xl bg-card shadow-xl ring-1 ring-border/60">
      <ol className="grid grid-cols-6 gap-1.5 border-b border-border/60 bg-surface-2 p-3">
        {FLOW.map((s, i) => (
          <li key={s.short}>
            <button
              type="button"
              onClick={() => go?.(i)}
              className={cn(
                "flex w-full flex-col items-center gap-1 rounded-xl p-2 text-center transition",
                step === i
                  ? "bg-card shadow ring-2 ring-brand"
                  : i < step
                    ? "opacity-80"
                    : "opacity-40",
              )}
            >
              <span className="flex size-6 items-center justify-center rounded-full bg-primary text-[0.7rem] font-bold text-primary-foreground dark:bg-brand dark:text-brand-foreground">
                {i + 1}
              </span>
              <s.icon className="size-4" />
              <span className="hidden text-[0.7rem] leading-tight font-semibold sm:block">
                {s.short}
              </span>
            </button>
          </li>
        ))}
      </ol>

      <div
        key={step < 2 ? step : "track"}
        className="min-h-[24rem] p-5 animate-in fade-in duration-500 sm:p-6"
      >
        {step === 0 && (
          <div>
            <p className="text-sm text-muted-foreground">
              The deck has 10 cards. The guide says: choose 1–2 that interest
              you and fit your lifestyle.
            </p>
            <div className="mt-4 grid grid-cols-5 gap-2.5">
              {DECK.map((c) => {
                const picked = c.id === "caffeine" || c.id === "blue";
                return (
                  <div
                    key={c.id}
                    className={cn(
                      "transition duration-500",
                      picked
                        ? "-translate-y-2 scale-105"
                        : "scale-95 opacity-35",
                    )}
                  >
                    <Front
                      c={c}
                      className={cn(picked && "ring-4 ring-brand")}
                    />
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="grid items-start gap-4 sm:grid-cols-[1fr_1fr_0.9fr]">
            <figure>
              <p className="mb-2 text-xs font-bold tracking-wider text-muted-foreground uppercase">
                Front: the habit
              </p>
              <Front c={caff} />
            </figure>
            <figure>
              <p className="mb-2 text-xs font-bold tracking-wider text-muted-foreground uppercase">
                Back: why and how
              </p>
              <Back c={caff} />
            </figure>
            <div className="space-y-3 self-center text-sm leading-relaxed">
              <p className="rounded-2xl bg-surface-2 p-3">
                <b>Why</b> is one short reason the habit may help.
              </p>
              <p className="rounded-2xl bg-brand-soft p-3 ring-1 ring-brand/40">
                The second tip links the habit to something you already do:{" "}
                <i>“After eating lunch, make a cup of herbal tea.”</i>
              </p>
            </div>
          </div>
        )}

        {step >= 2 && step <= 4 && (
          <div className="grid items-start gap-4 sm:grid-cols-[1fr_1.1fr]">
            <div className="space-y-3">
              {[
                { c: caff, rate: [6, 9] as [number, number] },
                { c: blue, rate: [8, 4] as [number, number] },
                ...(step >= 4 ? [{ c: card("wake"), rate: undefined }] : []),
              ].map(({ c, rate }) => (
                <div key={c.id} className="flex items-center gap-3">
                  <div className="w-28 shrink-0 sm:w-36">
                    <Front c={c} rate={step === 3 ? rate : undefined} />
                  </div>
                  <div className="text-sm leading-snug">
                    <p className="font-bold">{c.title}</p>
                    <p className="mt-1 flex items-center gap-1.5 text-muted-foreground">
                      <StickerDot c={c} size="size-5" />{" "}
                      {MARK[c.id] ? `${MARK[c.id].colour} sticker with a ${MARK[c.id].name}` : "matching sticker"}
                    </p>
                    {step === 3 && rate && (
                      <p className="mt-1 text-xs font-semibold">
                        example rating: difficulty {rate[0]}, usefulness {rate[1]}
                      </p>
                    )}
                    {step === 4 && c.id === "wake" && (
                      <p className="mt-1 text-xs font-semibold text-primary dark:text-brand">
                        added in week 3
                      </p>
                    )}
                  </div>
                </div>
              ))}
              {step === 2 && (
                <p className="rounded-2xl bg-brand-soft p-3 text-sm ring-1 ring-brand/40">
                  <Star className="mr-1 inline size-4 fill-current" /> After <b>Demo Day</b>, each sticker
                  got a shape as well as a colour, so colour is not the only cue. The star is on the real
                  Caffeine Cutoff card; the other shapes are examples.
                </p>
              )}
            </div>
            <Calendar step={step} />
          </div>
        )}

        {step === 5 && (
          <div className="grid items-start gap-4 sm:grid-cols-[1.4fr_0.6fr]">
            <div>
              <p className="text-sm text-muted-foreground">
                The patient brings the calendar and sorts the cards at the
                visit.
              </p>
              <div className="mt-3 grid grid-cols-3 gap-2.5">
                {PILES.map((p) => (
                  <div
                    key={p.k}
                    className={cn("rounded-2xl p-3 ring-1", p.tone)}
                  >
                    <p className="flex items-center justify-center gap-1.5 text-sm font-bold">
                      <p.icon className="size-4" /> {p.k}
                    </p>
                    <div className="mt-2.5 flex justify-center">
                      {p.cards.map((id, i) => (
                        <div
                          key={id}
                          className={cn(
                            "w-16 sm:w-20",
                            i > 0 && "-ml-8 rotate-6",
                          )}
                        >
                          <Front c={card(id)} />
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
              <p className="mt-3 text-center text-sm font-semibold">
                The calendar shows what they did; the piles show what worked.
              </p>
            </div>
            <figure className="text-center">
              <div className="rounded-2xl bg-surface-2 p-3 ring-1 ring-border/60">
                <Zoomable
                  src={img("nt-guide-qr")}
                  alt="The final user guide with a QR code that links to more information and the research behind the cards"
                  className="mx-auto max-h-[20rem] w-auto object-contain"
                />
              </div>
              <figcaption className="mt-1.5 text-xs text-muted-foreground">
                Final guide: a QR code links to the research behind each card
              </figcaption>
            </figure>
          </div>
        )}
      </div>
    </div>
  );
}

/** V.1 sticker sheets: one plain colour per card (symbols came after Demo Day). Illustrative. */
export function StickerSheets() {
  const sheets = ["caffeine", "blue", "sunlight", "exercise"].map(card);
  return (
    <div className="rounded-2xl bg-white p-3 text-night shadow-lg ring-1 ring-border">
      <p className="flex items-center justify-between text-sm font-bold">
        <span className="flex items-center gap-1.5">
          <Sticker className="size-4" /> Sticker sheets
        </span>
        <span className="text-xs font-semibold text-night/50">one colour per card</span>
      </p>
      <div className="mt-2 grid grid-cols-4 gap-2">
        {sheets.map((c) => (
          <div key={c.id} className="grid grid-cols-3 gap-1 rounded-md bg-night/[0.04] p-1.5 ring-1 ring-night/10" title={c.title}>
            {Array.from({ length: 9 }, (_, i) => (
              <span key={i} className="aspect-square">
                <StickerDot c={c} plain />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
