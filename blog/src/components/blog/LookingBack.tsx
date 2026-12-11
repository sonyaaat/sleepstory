import type { ReactNode } from "react";
import { ArrowRight, Lightbulb, RefreshCw, Rocket, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { TONES, type Tone } from "@/components/blog/blocks";

type Lesson = { icon: LucideIcon; tone: Tone; lead: string; text: ReactNode };
type Swap = { icon: LucideIcon; tone: Tone; now: ReactNode; next: ReactNode };
type Step = { label: string; sub: string; tone: Tone; why: ReactNode };

// Next steps sit in one row on wider screens, one column per step (written out so Tailwind keeps the classes).
const NEXT_COLS: Record<number, string> = { 2: "sm:grid-cols-2", 3: "sm:grid-cols-3", 4: "sm:grid-cols-4" };

/**
 * Reflection in three tabs: what we learned, what we'd do differently, what comes next.
 * Hidden tabs stay in the page (display: none), so every word still counts and prints.
 */
export function LookingBack({ lessons, swaps, next, footer, tab = 0, onTab, pick = 0, onPick }: { lessons: Lesson[]; swaps: Swap[]; next: Step[]; footer?: ReactNode; tab?: number; onTab?: (i: number) => void; pick?: number; onPick?: (i: number) => void }) {
  const tabs = [
    { label: "What we learned", icon: Lightbulb },
    { label: "What we'd do differently", icon: RefreshCw },
    { label: "What comes next", icon: Rocket },
  ];
  return (
    <div className="rounded-3xl bg-card p-4 ring-1 ring-border/60 sm:p-6">
      <div className="no-print flex flex-wrap gap-1 rounded-full bg-muted p-1" role="tablist" aria-label="Looking back">
        {tabs.map((t, i) => (
          <button
            key={t.label}
            type="button"
            role="tab"
            aria-selected={tab === i}
            onClick={() => onTab?.(i)}
            className={cn("flex flex-1 items-center justify-center gap-1.5 rounded-full px-4 py-2.5 text-sm font-semibold whitespace-nowrap transition sm:text-base", tab === i ? "bg-primary text-primary-foreground shadow dark:bg-brand dark:text-brand-foreground" : "text-muted-foreground hover:text-foreground")}
          >
            <t.icon className="size-4" /> {t.label}
          </button>
        ))}
      </div>

      <div className={cn("mt-5 grid gap-3 sm:grid-cols-3 print:grid", tab === 0 ? "animate-in fade-in" : "hidden")}>
        {lessons.map((l) => (
          <div key={l.lead} className={cn("flex flex-col rounded-2xl p-5 ring-1", TONES[l.tone].card)}>
            <span className={cn("flex size-11 items-center justify-center rounded-2xl", TONES[l.tone].icon)}>
              <l.icon className="size-5" />
            </span>
            <p className="mt-3 text-lg leading-snug font-bold">{l.lead}</p>
            <p className="mt-1.5 text-base leading-snug">{l.text}</p>
          </div>
        ))}
      </div>

      <div className={cn("mt-5 space-y-2.5 print:block", tab === 1 ? "animate-in fade-in" : "hidden")}>
        <div className="hidden grid-cols-[1fr_auto_1fr] gap-3 px-4 text-xs font-bold tracking-wider text-muted-foreground uppercase sm:grid">
          <span>This term</span>
          <span className="w-5" />
          <span>Next time</span>
        </div>
        {swaps.map((s, i) => (
          <div key={i} className="grid items-center gap-2 rounded-2xl bg-surface-2 p-4 ring-1 ring-border/60 sm:grid-cols-[1fr_auto_1fr] sm:gap-3">
            <p className="flex items-start gap-3 text-base leading-snug text-muted-foreground">
              <span className={cn("flex size-8 shrink-0 items-center justify-center rounded-xl", TONES[s.tone].icon)}>
                <s.icon className="size-4" />
              </span>
              <span>{s.now}</span>
            </p>
            <ArrowRight className="hidden size-5 text-brand sm:block" />
            <p className="text-base leading-snug font-bold">{s.next}</p>
          </div>
        ))}
      </div>

      <div className={cn("mt-5 print:block", tab === 2 ? "animate-in fade-in" : "hidden")}>
        <ol className={cn("relative grid gap-3", NEXT_COLS[next.length] ?? "sm:grid-cols-4")} role="tablist" aria-label="Next steps">
          {/* The line joins the first and last dots: it starts and ends half a column in. */}
          <div className="absolute top-6 hidden h-0.5 bg-border sm:block" style={{ left: `${50 / next.length}%`, right: `${50 / next.length}%` }} aria-hidden="true" />
          {next.map((s, i) => (
            <li key={s.label} className="relative">
              <button
                type="button"
                role="tab"
                aria-selected={pick === i}
                onClick={() => onPick?.(i)}
                className={cn("flex w-full flex-col items-center rounded-2xl p-3 text-center ring-1 transition", pick === i ? cn(TONES[s.tone].card, "shadow-md") : "bg-card ring-transparent hover:ring-border")}
              >
                <span className={cn("flex size-9 items-center justify-center rounded-full text-sm font-bold ring-4 ring-card transition", TONES[s.tone].icon, pick === i && "scale-110")}>{i + 1}</span>
                <span className="mt-2 text-base leading-snug font-bold">{s.label}</span>
                <span className="mt-0.5 text-sm leading-snug text-muted-foreground">{s.sub}</span>
              </button>
            </li>
          ))}
        </ol>
        {next.map((s, i) => (
          <div key={s.label} className={cn("mt-3 rounded-2xl border-l-4 bg-surface-2 px-4 py-3 print:block", TONES[s.tone].border, pick === i ? "animate-in fade-in" : "hidden")}>
            <p className="text-xs font-bold tracking-wider text-muted-foreground uppercase">Why this is next</p>
            <p className="mt-1 text-base leading-snug">{s.why}</p>
          </div>
        ))}
        {footer && <div className="mt-4 text-base">{footer}</div>}
      </div>
    </div>
  );
}
