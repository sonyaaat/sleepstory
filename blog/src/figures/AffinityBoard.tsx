import { Shuffle, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { FAMILY_CLASS, SOURCE_TONE } from "@/components/blog/palette";

type Kind = "interview" | "partner" | "literature";
type Note = { text: string; kind: Kind; src: string; group: number };

export const INSIGHTS = [
  "Memory keeps the worst and the latest nights",
  "Neither the patient nor the watch is the whole truth",
  "Tracking fails when it gives nothing back",
  "People know the advice; they need help acting on it",
  "Treatment without pills is hard to reach",
];

// Short paraphrases of our interview notes, co-creation notes and the literature.
const NOTES: Note[] = [
  { text: "The most frustrating nights come to mind first", kind: "interview", src: "Patient, 21", group: 0 },
  { text: "Talks about how they feel right now, not the past weeks", kind: "interview", src: "Patient, 23", group: 0 },
  { text: "Remembers the last few nights, not weeks ago", kind: "interview", src: "Student, 21", group: 0 },
  { text: "Recall is pulled toward the peak and the end", kind: "literature", src: "Horwitz et al., 2023", group: 0 },
  { text: "Recalled trouble sleeping didn't match day-to-day ratings", kind: "literature", src: "Mindlis et al., 2026", group: 0 },
  { text: "Once felt 2–3 hours of sleep as about 7", kind: "interview", src: "Patient, 23", group: 1 },
  { text: "Trackers are much weaker at spotting wake than sleep", kind: "literature", src: "Chinoy et al., 2021", group: 1 },
  { text: "The gap between tracker and feeling is useful in itself", kind: "partner", src: "Prof. Edith", group: 1 },
  { text: "Barrier to AI tracking: not trusting its accuracy", kind: "partner", src: "Patient partner", group: 1 },
  { text: "Doesn't track: sees little value in it", kind: "interview", src: "Patient, 21", group: 2 },
  { text: "Would use voice, if it showed trends", kind: "interview", src: "Patient, 21", group: 2 },
  { text: "Consistency is the biggest challenge", kind: "interview", src: "Student, 21", group: 2 },
  { text: "Only 37% of paper diary entries were on time", kind: "literature", src: "Clegg-Kraynok et al., 2023", group: 2 },
  { text: "People are bad at consistent self-reporting", kind: "partner", src: "Prof. Edith", group: 2 },
  { text: "Avoids the doctor: expects advice like “not using phones”", kind: "interview", src: "Student, 21", group: 3 },
  { text: "Phone in bed is the biggest barrier to sleep", kind: "interview", src: "Student, 21", group: 3 },
  { text: "People know sleep hygiene and still don't do it", kind: "partner", src: "Prof. Edith", group: 3 },
  { text: "Stickers are easier to keep up than long notes", kind: "partner", src: "Ontario Health Team", group: 3 },
  { text: "Routine visit: explain, get pills, come back for a refill", kind: "interview", src: "Patient, 23", group: 4 },
  { text: "Doesn't want to depend on medication", kind: "interview", src: "Patient, 23", group: 4 },
  { text: "Relies on melatonin; still wakes at night", kind: "interview", src: "Patient, 21", group: 4 },
  { text: "CBT-I is first-line, yet few patients are referred", kind: "literature", src: "Koffel et al., 2018", group: 4 },
];

// Same colour per source as everywhere else in the post (SOURCE_TONE). Notes are paper, so their text stays dark in both themes.
const kind = (label: string, k: Kind) => ({ label, note: cn(FAMILY_CLASS[SOURCE_TONE[k]].note, "text-note-ink"), dot: FAMILY_CLASS[SOURCE_TONE[k]].solid });
const KIND: Record<Kind, { label: string; note: string; dot: string }> = {
  interview: kind("Interview", "interview"),
  partner: kind("Community partner", "partner"),
  literature: kind("Literature", "literature"),
};

// Deterministic "messy" positions for the ungrouped board.
const SCATTER = NOTES.map((_, i) => {
  const k = (i * 7) % NOTES.length; // shuffled slot, so groups start mixed
  return { x: (k % 5) * 20 + ((i * 13) % 4), y: Math.floor(k / 5) * 17 + ((i * 5) % 4), r: ((i * 13) % 9) - 4 };
});

/** step 0: notes unsorted · 1: grouped · 2–6: one insight at a time. */
export function AffinityBoard({ step = 0, go }: { step?: number; go?: (i: number) => void }) {
  const grouped = step >= 1;
  const focus = step >= 2 ? step - 2 : null;
  const setGrouped = (f: (g: boolean) => boolean) => go?.(f(grouped) ? 1 : 0);
  const rows = Math.max(...INSIGHTS.map((_, g) => NOTES.filter((n) => n.group === g).length));
  return (
    <div className="rounded-3xl bg-surface-2 p-4 ring-1 ring-border/60 sm:p-6">
      <div className="flex flex-wrap items-center gap-3">
        <Button onClick={() => setGrouped((g) => !g)} className="h-10 rounded-full bg-primary px-4 text-primary-foreground dark:bg-brand dark:text-brand-foreground">
          {grouped ? <Shuffle /> : <Sparkles />}
          {grouped ? "Scatter the notes" : "Group into insights"}
        </Button>
        <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
          {(Object.keys(KIND) as Kind[]).map((k) => (
            <span key={k} className="flex items-center gap-1.5">
              <span className={cn("size-2.5 rounded-full", KIND[k].dot)} /> {KIND[k].label}
            </span>
          ))}
        </div>
      </div>

      {/* Desktop: animated board */}
      <div className="relative mt-5 hidden md:block" style={{ height: grouped ? `${6 + rows * 6.4}rem` : "32rem", transition: "height .6s ease" }}>
        {grouped &&
          INSIGHTS.map((t, g) => (
            <p key={t} className={cn("absolute top-0 px-1 text-sm leading-tight font-bold transition-opacity duration-500", focus !== null && focus !== g && "opacity-25")} style={{ left: `${g * 20}%`, width: "19%" }}>
              <span className="mb-1 block font-display text-2xl text-primary dark:text-brand">{g + 1}</span>
              {t}
            </p>
          ))}
        {NOTES.map((n, i) => {
          const idx = NOTES.filter((m, j) => m.group === n.group && j < i).length;
          const pos = grouped
            ? { left: `${n.group * 20}%`, top: `${6.2 + idx * 6.4}rem`, transform: "rotate(0deg)" }
            : { left: `${SCATTER[i].x}%`, top: `${SCATTER[i].y}%`, transform: `rotate(${SCATTER[i].r}deg)` };
          return (
            <div
              key={i}
              className={cn(
                "absolute w-[18.5%] rounded-lg p-2 text-[0.78rem] leading-snug shadow-md transition-all duration-700 ease-out",
                KIND[n.kind].note,
                focus !== null && focus !== n.group && "opacity-20",
                focus === n.group && "z-10 scale-105 ring-2 ring-primary dark:ring-brand",
              )}
              style={{ ...pos, transitionDelay: `${(i % 6) * 40}ms` }}
            >
              {n.text}
              <span className="mt-1 block text-[0.65rem] font-semibold opacity-70">{n.src}</span>
            </div>
          );
        })}
      </div>

      {/* Mobile: a list (all notes, then one insight at a time) */}
      <div className="mt-5 space-y-5 md:hidden">
        {!grouped && (
          <div className="grid grid-cols-2 gap-2">
            {NOTES.map((n) => (
              <div key={n.text} className={cn("rounded-lg p-2 text-xs leading-snug shadow-sm", KIND[n.kind].note)}>
                {n.text}
              </div>
            ))}
          </div>
        )}
        {INSIGHTS.map((t, g) => (
          <div key={t} className={cn(focus !== null && focus !== g && "hidden", !grouped && "hidden")}>
            <p className="font-bold">
              <span className="mr-2 font-display text-primary dark:text-brand">{g + 1}</span>
              {t}
            </p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {NOTES.filter((n) => n.group === g).map((n) => (
                <div key={n.text} className={cn("rounded-lg p-2 text-xs leading-snug shadow-sm", KIND[n.kind].note)}>
                  {n.text}
                  <span className="mt-1 block text-[0.65rem] font-semibold opacity-70">{n.src}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
