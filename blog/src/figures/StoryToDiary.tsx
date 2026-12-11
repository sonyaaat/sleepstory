import { useState } from "react";
import { BedDouble, Bot, Calculator, Check, Clock, Coffee, Hourglass, MessageSquareText, Moon, Pill, Share2, ShieldCheck, Smartphone, Sunrise, UserCheck, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { solid, tint, type Family } from "@/components/blog/palette";
import { img, Zoomable } from "@/components/blog/primitives";
import { Phone } from "@/components/blog/PhoneFrame";

type Field = { id: string; label: string; value: string; icon: LucideIcon; tone: Family; group: "diary" | "extra" | "provider"; unsure?: boolean };

// The story is the one testers type in the prototype's Task 1; the fields are what the app shows for it.
// Colours group the fields: the night (lavender), the morning (honey), what she took (berry), her habit card (sea) and the note for her provider (dusk).
const FIELDS: Field[] = [
  { id: "bed", label: "Got into bed", value: "12:30 am", icon: BedDouble, tone: "lavender", group: "diary", unsure: true },
  { id: "latency", label: "Time to fall asleep", value: "about 1 h", icon: Hourglass, tone: "lavender", group: "diary", unsure: true },
  { id: "wakes", label: "Woke up in the night", value: "2 times", icon: Moon, tone: "lavender", group: "diary" },
  { id: "waso", label: "Awake during the night", value: "about 20 min", icon: Clock, tone: "lavender", group: "diary", unsure: true },
  { id: "wake", label: "Wake-up time", value: "8:15 am", icon: Sunrise, tone: "honey", group: "diary" },
  { id: "caffeine", label: "Late caffeine", value: "energy drink", icon: Coffee, tone: "berry", group: "extra" },
  { id: "phone", label: "Block Blue Light card", value: "not this time", icon: Smartphone, tone: "sea", group: "extra" },
  { id: "pill", label: "Sleep aid", value: "melatonin", icon: Pill, tone: "berry", group: "extra" },
  { id: "note", label: "For your provider", value: "“a really bad headache”", icon: MessageSquareText, tone: "dusk", group: "provider" },
];

const STORY: (string | [string, string])[] = [
  "I ",
  ["went to bed around 12:30", "bed"],
  " but ",
  ["it took me about an hour to fall asleep", "latency"],
  ". I ",
  ["woke up twice", "wakes"],
  " and ",
  ["was awake for about 20 minutes", "waso"],
  ". ",
  ["I got up at 8:15", "wake"],
  ". I ",
  ["had an energy drink at 4 pm", "caffeine"],
  ", ",
  ["scrolled my phone in bed", "phone"],
  " and ",
  ["took a melatonin", "pill"],
  ". I also ",
  ["had a really bad headache", "note"],
  ".",
];

export const AI_STEPS: { who: "Patient" | "AI" | "Code"; title: string; icon: LucideIcon }[] = [
  { who: "Patient", title: "Tells the night", icon: MessageSquareText },
  { who: "AI", title: "Sorts words into the diary", icon: Bot },
  { who: "Code", title: "Checks every answer", icon: ShieldCheck },
  { who: "Patient", title: "Confirms or fixes", icon: UserCheck },
  { who: "Code", title: "Calculates the numbers", icon: Calculator },
  { who: "Patient", title: "Approves & shares", icon: Share2 },
];

// Who does each step: the patient (moon yellow, as in the app), the AI (lavender) or plain code (sea).
const WHO_TONE = { Patient: "bg-brand text-brand-foreground", AI: solid("lavender"), Code: solid("sea") };
const FACES = ["Very poor", "Poor", "Fair", "Good", "Very good"];

export function StoryToDiary({ step = 1, go }: { step?: number; go?: (i: number) => void }) {
  const [hover, setHover] = useState<string | null>(null);
  const field = (id: string) => FIELDS.find((f) => f.id === id)!;
  const sorted = step >= 1;
  return (
    <div className="on-night overflow-hidden rounded-3xl bg-night text-white shadow-xl">
      {/* who does what */}
      <ol className="grid grid-cols-6 gap-1.5 border-b border-white/10 bg-night-2 p-3">
        {AI_STEPS.map((s, i) => {
          const Icon = s.icon;
          return (
            <li key={s.title}>
              <button type="button" onClick={() => go?.(i)} className={cn("flex w-full flex-col items-center gap-1 rounded-xl p-2 text-center transition", step === i ? "bg-white/15 ring-2 ring-brand" : i < step ? "opacity-80" : "opacity-40")}>
                <span className={cn("rounded-full px-1.5 py-0.5 text-[0.6rem] font-bold", WHO_TONE[s.who])}>{s.who}</span>
                <Icon className="size-4" />
                <span className="hidden text-[0.7rem] leading-tight font-semibold sm:block">{s.title}</span>
              </button>
            </li>
          );
        })}
      </ol>

      <div className="grid gap-5 p-5 sm:p-6 md:grid-cols-2">
        <div>
          <p className="text-xs font-bold tracking-wider text-white/60 uppercase">Maya's morning story</p>
          <p className="mt-2 rounded-2xl bg-white/5 p-4 text-[1.02rem] leading-loose ring-1 ring-white/10">
            {STORY.map((part, i) =>
              typeof part === "string" ? (
                <span key={i}>{part}</span>
              ) : (
                <mark
                  key={i}
                  tabIndex={0}
                  onMouseEnter={() => setHover(part[1])}
                  onMouseLeave={() => setHover(null)}
                  onFocus={() => setHover(part[1])}
                  className={cn(
                    "rounded-md px-0.5 text-inherit transition-colors duration-500",
                    sorted ? cn(tint(field(part[1]).tone), hover === part[1] && "ring-2 ring-brand") : "bg-transparent",
                  )}
                  style={{ transitionDelay: sorted && step === 1 ? `${i * 60}ms` : "0ms" }}
                >
                  {part[0]}
                </mark>
              ),
            )}
          </p>
          {step === 2 && (
            <ul className="mt-3 space-y-1.5 text-sm animate-in fade-in">
              {["Values in range (no 30-hour nights)", "Times add up (asleep after bed)", "Notes match the story word for word"].map((t) => (
                <li key={t} className="flex items-center gap-2">
                  <span className={cn("flex size-5 items-center justify-center rounded-full", solid("sea"))}>
                    <Check className="size-3" />
                  </span>
                  {t}
                </li>
              ))}
            </ul>
          )}
          {step === 3 && (
            <div className="mt-3 animate-in fade-in">
              <p className="text-sm text-white/70">How did you sleep? The patient picks; the app never suggests.</p>
              <div className="mt-2 grid grid-cols-5 gap-1.5">
                {FACES.map((f) => (
                  <span key={f} className={cn("rounded-xl px-1 py-2 text-center text-[0.7rem]", f === "Poor" ? "bg-brand font-bold text-brand-foreground" : "bg-white/10")}>
                    {f}
                  </span>
                ))}
              </div>
            </div>
          )}
          {step === 0 && <p className="mt-3 text-sm text-white/60">Spoken, typed, or skipped entirely with “Tap answers”.</p>}
        </div>

        <div className="min-h-[22rem]">
          {step <= 3 && (
            <>
              <p className="text-xs font-bold tracking-wider text-white/60 uppercase">“Here's what I heard”</p>
              <div className="mt-2 space-y-1 rounded-2xl bg-white/5 p-2 ring-1 ring-white/10">
                {FIELDS.map((f, i) => {
                  const Icon = f.icon;
                  return (
                    <div
                      key={f.id}
                      onMouseEnter={() => setHover(f.id)}
                      onMouseLeave={() => setHover(null)}
                      className={cn("flex items-center gap-2.5 rounded-xl px-2.5 py-1.5 transition-all duration-500", hover === f.id && "bg-white/15", !sorted && "opacity-30")}
                      style={{ transitionDelay: step === 1 ? `${i * 90}ms` : "0ms" }}
                    >
                      <span className={cn("flex size-6 items-center justify-center rounded-lg", tint(f.tone))}>
                        <Icon className="size-3.5" />
                      </span>
                      <span className="flex-1 text-[0.82rem] text-white/80">{f.label}</span>
                      <span className="text-[0.85rem] font-semibold">{sorted ? f.value : "…"}</span>
                      <span className="flex w-12 justify-end">
                        {step === 2 && <span className={cn("rounded-full px-1.5 text-[0.6rem] font-bold", solid("sea"))}>checked</span>}
                        {step === 3 && f.unsure && (
                          <span className="flex size-5 items-center justify-center rounded-full bg-brand text-brand-foreground">
                            <Check className="size-3" />
                          </span>
                        )}
                      </span>
                    </div>
                  );
                })}
              </div>
              {step === 3 && <p className="mt-2 text-xs text-white/60">Yellow ✓: “around”, “about”, confirmed by the patient.</p>}
            </>
          )}
          {step === 4 && (
            <div className="animate-in fade-in">
              <p className="text-xs font-bold tracking-wider text-white/60 uppercase">In the Sleep Snapshot, calculated by code</p>
              <div className="mt-2 overflow-hidden rounded-2xl ring-1 ring-white/15">
                <Zoomable src={img("final-snapshot-after")} alt="Snapshot section: worse nights tend to follow stressful days, late study and late caffeine; habit cards tried" className="w-full" />
              </div>
              <p className="mt-2 text-xs text-white/60">From 8 weeks of confirmed answers. No AI in this step.</p>
            </div>
          )}
          {step === 5 && (
            <div className="mx-auto w-44 animate-in fade-in">
              <Phone src={img("final-your-snapshot")} alt="The patient's own Sleep Snapshot with Stop sharing" />
              <p className="mt-2 text-center text-xs text-white/70">The patient sees exactly what the provider will see.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
