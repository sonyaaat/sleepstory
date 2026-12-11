import type { ReactNode } from "react";
import { ArrowRight, Check, Quote, X, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Reveal } from "@/components/blog/primitives";

// Visual blocks that break the text into short, scannable pieces. Everything inside data-prose counts as words.

// Accent families from the palette in index.css. Each one keeps one meaning across the post:
// honey = patients, lavender = research and the AI, dusk = partners and providers, sea = testers and code checks, berry = Demo Day.
export const TONES = {
  brand: { card: "bg-brand-soft ring-brand/40", icon: "bg-brand text-brand-foreground", border: "border-brand" },
  honey: { card: "bg-honey-soft ring-honey-line", icon: "bg-honey text-honey-on", border: "border-honey" },
  lavender: { card: "bg-lavender-soft ring-lavender-line", icon: "bg-lavender text-lavender-on", border: "border-lavender" },
  dusk: { card: "bg-dusk-soft ring-dusk-line", icon: "bg-dusk text-dusk-on", border: "border-dusk" },
  sea: { card: "bg-sea-soft ring-sea-line", icon: "bg-sea text-sea-on", border: "border-sea" },
  berry: { card: "bg-berry-soft ring-berry-line", icon: "bg-berry text-berry-on", border: "border-berry" },
  night: { card: "bg-night text-white ring-white/10", icon: "bg-brand text-brand-foreground", border: "border-brand" },
} as const;
export type Tone = keyof typeof TONES;

/** Wrapper for a row of blocks in the reading column (or wider). */
export function Blocks({ children, wide, className }: { children: ReactNode; wide?: boolean; className?: string }) {
  return (
    <Reveal className={cn("mx-auto my-8 px-4 sm:px-6", wide ? "max-w-5xl" : "max-w-2xl", className)}>
      <div data-prose>{children}</div>
    </Reveal>
  );
}

export function Callout({ tone = "brand", icon: Icon, title, children, className }: { tone?: Tone; icon?: LucideIcon; title?: ReactNode; children: ReactNode; className?: string }) {
  const t = TONES[tone];
  return (
    <div className={cn("rounded-3xl p-5 ring-1 sm:p-6", t.card, className)}>
      <div className="flex gap-4">
        {Icon && (
          <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-2xl", t.icon)}>
            <Icon className="size-5" />
          </span>
        )}
        <div className="min-w-0 flex-1 leading-relaxed">
          {title && <p className="mb-1 text-lg leading-snug font-bold">{title}</p>}
          <div className="text-[1rem]">{children}</div>
        </div>
      </div>
    </div>
  );
}

/** A horizontal path of short steps, e.g. how a decision was made. */
export function Path({ steps }: { steps: { label: ReactNode; sub?: ReactNode; tone?: Tone }[] }) {
  return (
    <ol className="flex flex-col gap-2 sm:flex-row sm:items-stretch">
      {steps.map((s, i) => (
        <li key={i} className="flex flex-1 items-center gap-2">
          <div className={cn("h-full flex-1 rounded-2xl p-3 ring-1", TONES[s.tone ?? "lavender"].card)}>
            <p className="font-bold leading-snug">{s.label}</p>
            {s.sub && <p className="mt-0.5 text-sm text-muted-foreground">{s.sub}</p>}
          </div>
          {i < steps.length - 1 && <ArrowRight className="hidden size-5 shrink-0 text-muted-foreground sm:block" />}
        </li>
      ))}
    </ol>
  );
}

export function StatCard({ big, label, tone = "lavender", icon: Icon, children }: { big: ReactNode; label: ReactNode; tone?: Tone; icon?: LucideIcon; children?: ReactNode }) {
  const t = TONES[tone];
  return (
    <div className={cn("flex flex-col rounded-3xl p-5 ring-1", t.card)}>
      <div className="flex items-center gap-3">
        {Icon && (
          <span className={cn("flex size-10 items-center justify-center rounded-2xl", t.icon)}>
            <Icon className="size-5" />
          </span>
        )}
        <p className="font-display text-3xl leading-none">{big}</p>
      </div>
      <p className="mt-3 font-bold leading-snug">{label}</p>
      {children && <div className="mt-1 text-sm leading-relaxed text-muted-foreground">{children}</div>}
    </div>
  );
}

export function PullQuote({ children, who }: { children: ReactNode; who: ReactNode }) {
  return (
    <figure className="relative rounded-3xl bg-night p-6 text-white sm:p-8">
      <Quote className="absolute top-5 right-6 size-10 text-brand/40" />
      <blockquote className="font-display text-2xl leading-snug sm:text-3xl">{children}</blockquote>
      <figcaption className="mt-3 text-sm text-white/70">{who}</figcaption>
    </figure>
  );
}

/** "Because insight → we designed" rows. */
/** Short reasons, one per row: a small icon, a bold lead-in and one plain sentence. Nothing is blown up. */
export function Reasons({ items }: { items: { icon: LucideIcon; lead: ReactNode; text: ReactNode; tone: Tone }[] }) {
  return (
    <ul className="space-y-2.5">
      {items.map((it, i) => {
        const t = TONES[it.tone];
        const Icon = it.icon;
        return (
          <li key={i} className={cn("flex gap-3 rounded-2xl border-l-4 bg-surface-2 p-4 ring-1 ring-border/60", t.border)}>
            <span className={cn("mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-xl", t.icon)}>
              <Icon className="size-4" />
            </span>
            <p className="text-[1rem] leading-relaxed">
              <b>{it.lead}</b> {it.text}
            </p>
          </li>
        );
      })}
    </ul>
  );
}

export function LinkRows({ rows }: { rows: { from: ReactNode; to: ReactNode; n: number }[] }) {
  return (
    <div className="space-y-2">
      {rows.map((r) => (
        <div key={r.n} className="grid items-center gap-2 sm:grid-cols-[1fr_auto_1fr]">
          <div className="flex items-center gap-3 rounded-2xl bg-surface-2 p-3 ring-1 ring-border/60">
            <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary font-display text-sm text-primary-foreground dark:bg-brand dark:text-brand-foreground">{r.n}</span>
            <span className="text-sm leading-snug">{r.from}</span>
          </div>
          <ArrowRight className="mx-auto hidden size-5 text-primary sm:block dark:text-brand" />
          <div className="rounded-2xl bg-brand-soft p-3 text-sm leading-snug font-semibold ring-1 ring-brand/40">{r.to}</div>
        </div>
      ))}
    </div>
  );
}

export function GoodBad({ good, bad, goodTitle = "What worked", badTitle = "What tripped people up" }: { good: ReactNode[]; bad: ReactNode[]; goodTitle?: ReactNode; badTitle?: ReactNode }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <div className="rounded-2xl bg-good/10 p-4 ring-1 ring-good/25">
        <p className="mb-2 text-sm font-bold text-good">{goodTitle}</p>
        <ul className="space-y-1.5 text-sm leading-snug">
          {good.map((g, i) => (
            <li key={i} className="flex gap-2">
              <Check className="mt-0.5 size-4 shrink-0 text-good" /> <span>{g}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="rounded-2xl bg-warn p-4 ring-1 ring-warn-foreground/20">
        <p className="mb-2 text-sm font-bold text-warn-foreground">{badTitle}</p>
        <ul className="space-y-1.5 text-sm leading-snug">
          {bad.map((g, i) => (
            <li key={i} className="flex gap-2">
              <X className="mt-0.5 size-4 shrink-0 text-warn-foreground" /> <span>{g}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function CardGrid({ items, cols = 3 }: { items: { icon: LucideIcon; title: ReactNode; body: ReactNode; tone: Tone }[]; cols?: 2 | 3 }) {
  return (
    <div className={cn("grid gap-3", cols === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2")}>
      {items.map((it, i) => {
        const t = TONES[it.tone];
        const Icon = it.icon;
        return (
          <div key={i} className={cn("rounded-3xl p-5 ring-1", t.card)}>
            <span className={cn("flex size-10 items-center justify-center rounded-2xl", t.icon)}>
              <Icon className="size-5" />
            </span>
            <p className="mt-3 font-bold leading-snug">{it.title}</p>
            <div className="mt-1 text-sm leading-relaxed">{it.body}</div>
          </div>
        );
      })}
    </div>
  );
}
