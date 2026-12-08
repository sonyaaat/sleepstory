import { CalendarClock, HelpCircle, NotebookPen, Pill, Stethoscope, UserRound, Watch, Brain } from "lucide-react";
import { cn } from "@/lib/utils";

// 12 weeks x 7 nights, 0 = good night ... 3 = very bad night. Illustrative pattern (not a real patient):
// a rough exam week in week 7 and a bad last week, so peak and recency both show.
const PATTERN = "1012101 2123210 0101012 1232321 1012101 0121012 2323332 1212101 0101210 1012101 0101011 1213232";
const NIGHTS = PATTERN.replace(/ /g, "").split("").map(Number);
const LAST = NIGHTS.length;
const remembered = (i: number) => NIGHTS[i] === 3 || i >= LAST - 4;
export const REMEMBERED_COUNT = NIGHTS.filter((_, i) => remembered(i)).length;
const WEEKS = Array.from({ length: 12 }, (_, w) => NIGHTS.slice(w * 7, w * 7 + 7));

// Fixed for the night panel (dark in both themes): brighter = worse night, coral = very poor.
const SEV = ["#4d3fa6", "#7a6be0", "#b3a9f5", "#ff8a7a"];

/**
 * The problem as a story, one state per scroll step:
 * 0 meet Maya · 1 nights fill in · 2 the visit · 3 what memory keeps · 4 the decision · 5 the usual tools · 6 a full record
 */
export function ProblemStory({ step }: { step: number }) {
  const filled = step >= 1;
  const memory = step >= 3 && step <= 5;
  const full = step === 6;
  return (
    <div className="relative overflow-hidden rounded-3xl bg-night p-5 text-white shadow-xl sm:p-7">
      {/* top bar: persona + timeline */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex size-11 items-center justify-center rounded-full bg-brand text-brand-foreground">
            <UserRound className="size-6" />
          </span>
          <div>
            <p className="font-bold">Maya, 21 · student with insomnia</p>
            <p className="text-xs text-white/60">a made-up patient, the same one as in our prototype</p>
          </div>
        </div>
        <span className={cn("flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-semibold transition", step >= 2 ? "bg-brand text-brand-foreground" : "bg-white/10 text-white/80")}>
          <CalendarClock className="size-4" /> {step >= 2 ? "Visit day: 15 minutes" : "Next visit in 12 weeks"}
        </span>
      </div>

      {/* the nights */}
      <div className="relative mx-auto mt-5 max-w-md">
        <div className="grid grid-cols-12 gap-1.5 sm:gap-2">
          {WEEKS.map((week, w) => (
            <div key={w} className="flex flex-col gap-1.5 sm:gap-2">
              {week.map((b, d) => {
                const i = w * 7 + d;
                const faded = memory && !remembered(i);
                return (
                  <span
                    key={d}
                    className={cn("aspect-square rounded-full transition-all duration-700", !filled && "scale-50 opacity-100", faded && "scale-50 opacity-10")}
                    style={{
                      background: filled ? SEV[b] : "transparent",
                      boxShadow: !filled ? "inset 0 0 0 1.5px rgba(255,255,255,.25)" : memory && !faded ? "0 0 0 2px var(--brand)" : "none",
                      transitionDelay: filled && step === 1 ? `${i * 14}ms` : `${(i % 12) * 15}ms`,
                    }}
                  />
                );
              })}
              <span className="mt-1 text-center text-[0.6rem] text-white/50 sm:text-xs">W{w + 1}</span>
            </div>
          ))}
        </div>

        {/* weekly trend when the diary keeps every night */}
        <div className={cn("grid grid-cols-12 items-end gap-1.5 overflow-hidden transition-all duration-700 sm:gap-2", full ? "mt-3 h-16 opacity-100" : "h-0 opacity-0")}>
          {WEEKS.map((week, w) => {
            const avg = week.reduce((a, b) => a + b, 0) / 7;
            return <div key={w} className="rounded-t-md bg-brand transition-all duration-700" style={{ height: full ? `${15 + avg * 28}%` : "0%" }} />;
          })}
        </div>

        {/* overlays */}
        <Bubble show={step === 2} side="right" icon={<Stethoscope className="size-4" />} who="Provider">
          How have you been sleeping since your last visit?
        </Bubble>
        <Bubble show={step === 3} side="left" icon={<Brain className="size-4" />} who="Maya remembers">
          {REMEMBERED_COUNT} of 84 nights: the worst ones and the last few.
        </Bubble>
      </div>

      {/* bottom strip changes per step */}
      <div className="mt-5 min-h-[5rem]">
        {step === 4 && (
          <div className="grid grid-cols-2 gap-3 animate-in fade-in slide-in-from-bottom-2">
            <Choice icon={<Pill className="size-5" />} title="Adjust sleep medication" />
            <Choice icon={<HelpCircle className="size-5" />} title="Refer to CBT-I" note="first-line treatment" />
            <p className="col-span-2 text-center text-sm text-white/70">…decided from {REMEMBERED_COUNT} remembered nights</p>
          </div>
        )}
        {step === 5 && (
          <div className="grid grid-cols-2 gap-3 animate-in fade-in slide-in-from-bottom-2">
            <Tool icon={<NotebookPen className="size-5" />} big="Filled in late" text="paper diaries are often completed later, from memory" />
            <Tool icon={<Watch className="size-5" />} big="Awake → asleep" text="sleep trackers often count time awake as sleep" />
          </div>
        )}
        {step === 6 && (
          <p className="text-center text-lg font-semibold animate-in fade-in">
            What the provider needs: <span className="text-brand">every night</span>, week by week.
          </p>
        )}
        {step < 4 && (
          <div className="flex flex-wrap items-center gap-4 text-xs text-white/70">
            <span className="font-semibold">Night:</span>
            {["good", "fair", "poor", "very poor"].map((l, i) => (
              <span key={l} className="flex items-center gap-1.5">
                <span className="size-3 rounded-full" style={{ background: SEV[i] }} /> {l}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function Bubble({ show, side, icon, who, children }: { show: boolean; side: "left" | "right"; icon: React.ReactNode; who: string; children: React.ReactNode }) {
  return (
    <div
      className={cn(
        "pointer-events-none absolute top-1/2 z-10 w-[min(18rem,80%)] -translate-y-1/2 rounded-2xl bg-white p-4 text-night shadow-2xl transition-all duration-500",
        side === "right" ? "right-0" : "left-0",
        show ? "scale-100 opacity-100" : "scale-90 opacity-0",
      )}
    >
      <p className="flex items-center gap-1.5 text-xs font-bold tracking-wide uppercase opacity-70">
        {icon} {who}
      </p>
      <p className="mt-1 text-base leading-snug font-semibold">{children}</p>
    </div>
  );
}

function Choice({ icon, title, note }: { icon: React.ReactNode; title: string; note?: string }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-white/10 p-3 ring-1 ring-white/15">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-white/15">{icon}</span>
      <div>
        <p className="leading-tight font-bold">{title}</p>
        {note && <p className="text-xs text-brand">{note}</p>}
      </div>
    </div>
  );
}

function Tool({ icon, big, text }: { icon: React.ReactNode; big: string; text: string }) {
  return (
    <div className="rounded-2xl bg-white/10 p-3 ring-1 ring-white/15">
      <p className="flex items-center gap-2 font-display text-xl text-[#ff8a7a]">
        {icon} {big}
      </p>
      <p className="mt-1 text-sm text-white/80">{text}</p>
    </div>
  );
}
