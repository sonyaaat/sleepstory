import { Heart, SearchX, Users } from "lucide-react";
import { cn } from "@/lib/utils";
import { TONES, type Tone } from "@/components/blog/blocks";

const REASONS: { icon: typeof Heart; tone: Tone; lead: string; text: string }[] = [
  { icon: Heart, tone: "honey", lead: "It is close to us", text: "As students, we know how easily sleep slips around exams and deadlines." },
  { icon: Users, tone: "lavender", lead: "It is common", text: "Just over 20% of adults in Ontario report trouble falling or staying asleep (Ontario Health, 2025)." },
  { icon: SearchX, tone: "dusk", lead: "No tool we found fits the visit", text: "None of the 17 sleep apps and services we reviewed is built for insomnia in a short primary care visit." },
];

/** The three reasons stack up one by one; the current one is lit. Decorative: the words are in the step cards. */
export function WhyChose({ step = 0, go }: { step?: number; go?: (i: number) => void }) {
  return (
    <div className="rounded-3xl bg-card p-5 ring-1 ring-border/60 sm:p-7">
      <p className="text-xs font-bold tracking-wider text-muted-foreground uppercase">Why insomnia</p>
      <ol className="mt-4 space-y-3">
        {REASONS.map((r, i) => {
          const t = TONES[r.tone];
          const shown = i <= step;
          return (
            <li key={r.lead}>
              <button
                type="button"
                onClick={() => go?.(i)}
                className={cn(
                  "flex w-full items-start gap-3.5 rounded-2xl border-l-4 p-4 text-left ring-1 transition-all duration-500",
                  t.border,
                  shown ? "translate-y-0 opacity-100" : "translate-y-3 opacity-25",
                  i === step ? cn(t.card, "shadow-md") : "bg-surface-2 ring-border/60",
                )}
              >
                <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-xl transition", t.icon, i === step && "scale-105")}>
                  <r.icon className="size-5" />
                </span>
                <span className="flex-1">
                  <span className="block text-base leading-snug font-bold">{r.lead}</span>
                  <span className="mt-0.5 block text-sm leading-snug text-muted-foreground">{r.text}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
