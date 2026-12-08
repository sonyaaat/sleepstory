import { BookOpen, Bot } from "lucide-react";
import { REFS } from "@/content/refs";
import { Reveal } from "@/components/blog/primitives";
import { MoonMark } from "@/components/blog/chrome";
import { TEAM } from "@/config";

export function References() {
  return (
    <section id="references" className="scroll-mt-20 border-t border-border/60 py-16">
      <Reveal className="mx-auto max-w-2xl px-4 sm:px-6">
        <h2 className="flex items-center gap-3 font-display text-3xl">
          <BookOpen className="size-7 text-primary dark:text-brand" /> References
        </h2>
        <ol className="mt-6 space-y-4 text-[0.95rem] leading-relaxed">
          {REFS.map((r) => (
            <li key={r.id} id={`ref-${r.id}`} className="scroll-mt-24 pl-8 -indent-8">
              {r.apa}{" "}
              <a href={r.url} target="_blank" rel="noreferrer" className="break-all text-primary underline underline-offset-2 dark:text-brand">
                {r.url}
              </a>
            </li>
          ))}
        </ol>
      </Reveal>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="bg-night py-14 text-white/80">
      <div className="mx-auto grid max-w-5xl gap-10 px-4 sm:px-6 md:grid-cols-2">
        <div>
          <p className="flex items-center gap-2 font-display text-xl text-white">
            <MoonMark /> Team SSLAAM
          </p>
          <p className="mt-3 text-sm leading-relaxed">{TEAM.join(" · ")}</p>
          <p className="mt-3 text-sm leading-relaxed text-white/60">
            CS497 / HLTH480, University of Waterloo, Fall 2026. Thank you to our community partners, instructors, teaching assistant and the classmates who tested our prototypes.
          </p>
        </div>
        <div>
          <p className="flex items-center gap-2 font-semibold text-white">
            <Bot className="size-5" /> Declaration of AI use
          </p>
          <p className="mt-3 text-sm leading-relaxed">
            We used Claude (Anthropic) to transcribe and summarise testing sessions, organise citations, check references against their sources, and help build this page and edit its text. The team chose what to say, and every claim was checked against our notes, the feedback we received and the cited sources.
          </p>
        </div>
      </div>
    </footer>
  );
}
