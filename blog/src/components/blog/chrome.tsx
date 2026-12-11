import { useEffect, useMemo, useState } from "react";
import { ArrowDown, BookOpen, ChevronRight, ClipboardCheck, Moon, PenLine, Play, Smartphone, Sun, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { DRAFT, LINKS, SECTIONS, TEAM } from "@/config";

export function MoonMark({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={cn("size-6", className)}>
      <path d="M15 3a9 9 0 1 0 6 15a7.5 7.5 0 1 1 -6 -15z" fill="var(--brand)" />
    </svg>
  );
}

function useActiveSection() {
  const [active, setActive] = useState<string>("");
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement;
      setProgress(Math.min(1, h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight)));
      let cur = "";
      for (const s of [...SECTIONS.map((x) => x.id), "references"]) {
        const el = document.getElementById(s);
        if (el && el.getBoundingClientRect().top < window.innerHeight * 0.35) cur = s;
      }
      setActive(cur);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return { active, progress };
}

function ThemeToggle() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains("dark"));
  const toggle = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("ss-blog-theme", next ? "dark" : "light");
    } catch {
      /* private mode: the choice just isn't remembered */
    }
  };
  return (
    <Button variant="ghost" size="icon" onClick={toggle} aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}>
      {dark ? <Sun /> : <Moon />}
    </Button>
  );
}

export function TopBar() {
  const { active, progress } = useActiveSection();
  const current = SECTIONS.find((s) => s.id === active);
  return (
    <header className="no-print fixed inset-x-0 top-0 z-50 border-b border-border/60 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-7xl items-center gap-3 px-4 sm:px-6">
        <a href="#top" className="flex items-center gap-2">
          <MoonMark className="size-[22px]" />
          <span className="font-display text-lg">SleepSnap</span>
        </a>
        <span className="hidden truncate text-sm text-muted-foreground sm:block">
          {current ? (
            <>
              <ChevronRight className="mr-1 inline size-4" />
              {current.n}. {current.title}
            </>
          ) : (
            "· a design story by team SSLAAM"
          )}
        </span>
        <div className="ml-auto flex items-center gap-1">
          <Button asChild size="sm" className="rounded-full bg-brand px-3 text-brand-foreground hover:bg-brand/85">
            <a href={LINKS.prototype} target="_blank" rel="noreferrer">
              <Smartphone /> Try the app
            </a>
          </Button>
          <ThemeToggle />
        </div>
      </div>
      <div className="h-0.5 bg-brand transition-[width] duration-150" style={{ width: `${progress * 100}%` }} />
    </header>
  );
}

/** Sticky table of contents with the seven rubric headings (wide screens only). */
export function Toc() {
  const { active } = useActiveSection();
  return (
    <nav aria-label="Sections" className="no-print fixed top-24 left-4 z-40 hidden w-52 min-[1680px]:block">
      <p className="mb-3 text-xs font-bold tracking-wider text-muted-foreground uppercase">In this post</p>
      <ol className="space-y-1 text-sm">
        {SECTIONS.map((s) => (
          <li key={s.id}>
            <a
              href={`#${s.id}`}
              className={cn(
                "flex items-center gap-2 rounded-lg px-2 py-1.5 text-muted-foreground transition hover:bg-muted hover:text-foreground",
                active === s.id && "bg-muted font-semibold text-foreground",
              )}
            >
              <span className={cn("flex size-5 shrink-0 items-center justify-center rounded-full border text-[0.65rem]", active === s.id && "border-brand bg-brand text-brand-foreground")}>{s.n}</span>
              {s.title}
            </a>
          </li>
        ))}
        <li>
          <a href="#references" className={cn("flex items-center gap-2 rounded-lg px-2 py-1.5 text-muted-foreground hover:bg-muted", active === "references" && "bg-muted font-semibold text-foreground")}>
            <BookOpen className="size-4" /> References
          </a>
        </li>
      </ol>
    </nav>
  );
}

const STARS = Array.from({ length: 46 }, (_, i) => ({
  x: (i * 37.7) % 100,
  y: (i * 61.3) % 100,
  r: i % 5 === 0 ? 1.6 : 1,
  d: (i % 7) * 0.45,
}));

/** 84 nights (12 weeks). Illustrative only: drawn to show the idea of the post, not anyone's real data. */
const NIGHTS = Array.from({ length: 84 }, (_, i) => {
  const v = (Math.sin(i * 1.7) + Math.sin(i * 0.37) * 0.8 + 2) / 4; // 0..1, smooth but varied
  return Math.round(v * 3); // 0..3 badness
});

export function Hero() {
  return (
    <header id="top" className="relative overflow-hidden bg-night pt-14 text-white">
      <svg aria-hidden="true" className="absolute inset-0 h-full w-full">
        {STARS.map((s, i) => (
          <circle key={i} className="star" cx={`${s.x}%`} cy={`${s.y}%`} r={s.r} fill="white" style={{ animationDelay: `${s.d}s` }} />
        ))}
      </svg>
      <div className="relative mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-[1.25fr_1fr] lg:items-center">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-sm text-white/80">
            <MoonMark className="size-4" /> Insomnia · primary care · design story
          </p>
          <h1 className="mt-6 font-display text-5xl leading-[1.05] sm:text-6xl lg:text-7xl">
            SleepSnap: From Nights <span className="text-brand">to Insights</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/80 sm:text-xl">
            How six students designed two ways to carry the months between insomnia appointments into a short visit with a primary care provider: an app and a deck of habit cards.
          </p>
          <div className="mt-6 flex flex-wrap gap-2 text-sm">
            <span className="rounded-full bg-brand px-3 py-1 font-semibold text-brand-foreground">Tech: SleepSnap app</span>
            <span className="rounded-full bg-white/15 px-3 py-1 font-semibold">Non-tech: Sleep Habit Cards</span>
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg" className="h-11 rounded-full bg-brand px-5 text-base text-brand-foreground hover:bg-brand/85">
              <a href="#problem">
                Start reading <ArrowDown />
              </a>
            </Button>
            <Button asChild size="lg" variant="outline" className="h-11 rounded-full border-white/30 bg-transparent px-5 text-base text-white hover:bg-white/10 hover:text-white">
              <a href={LINKS.video} target="_blank" rel="noreferrer">
                <Play /> 4-min demo video
              </a>
            </Button>
          </div>
          <p className="mt-10 text-sm leading-relaxed text-white/60">
            Team SSLAAM · {TEAM.join(", ")}
            <br />
            CS497 / HLTH480, University of Waterloo · December 2026 · about a 9-minute read
          </p>
        </div>
        <div className="floaty" aria-hidden="true">
          <div className="rounded-3xl bg-white/5 p-5 ring-1 ring-white/10 backdrop-blur-sm">
            <p className="text-xs font-semibold tracking-wider text-white/60 uppercase">12 weeks between visits</p>
            <div className="mt-3 grid grid-cols-12 gap-1.5">
              {NIGHTS.map((b, i) => (
                <span
                  key={i}
                  className="aspect-square rounded-full"
                  style={{ background: ["#4d3fa6", "#7a6be0", "#b3a9f5", "#ff8a7a"][b], opacity: i > 79 || b === 3 ? 1 : 0.25 + (i / 84) * 0.3 }}
                />
              ))}
            </div>
            <p className="mt-4 text-sm text-white/70">
              Each dot is a night. By the visit, memory keeps the <span className="font-semibold text-[#ff8a7a]">worst</span> and the <span className="font-semibold text-white">latest</span>.
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}

type Count = { id: string; title: string; words: number; target: readonly [number, number] };

/** Team-only toolbar: live word counts per section, red items still to edit, rubric checklist. Hidden when DRAFT is false. */
export function DraftBar() {
  const [open, setOpen] = useState(false);
  const [counts, setCounts] = useState<Count[]>([]);
  const [todos, setTodos] = useState<HTMLElement[]>([]);
  const [figs, setFigs] = useState(0);
  useEffect(() => {
    const measure = () => {
      setCounts(
        SECTIONS.map((s) => {
          const sec = document.getElementById(s.id);
          let text = "";
          sec?.querySelectorAll<HTMLElement>("[data-prose]").forEach((p) => {
            const clone = p.cloneNode(true) as HTMLElement;
            clone.querySelectorAll("[data-todo] > span:first-child, [data-figure]").forEach((n) => n.remove());
            text += " " + clone.innerText;
          });
          const words = text.split(/\s+/).filter((w) => /[A-Za-z0-9]/.test(w)).length;
          return { id: s.id, title: s.title, words, target: s.words };
        }),
      );
      setTodos([...document.querySelectorAll<HTMLElement>("[data-todo]")]);
      setFigs(document.querySelectorAll("[data-figure]").length);
    };
    const t = setTimeout(measure, 600);
    return () => clearTimeout(t);
  }, [open]);
  const total = useMemo(() => counts.reduce((a, c) => a + c.words, 0), [counts]);
  if (!DRAFT) return null;
  const ok = total >= 1500 && total <= 2000;
  return (
    <div className="no-print fixed right-4 bottom-4 z-50 max-w-[calc(100vw-2rem)]">
      {open && (
        <div className="mb-3 max-h-[70vh] w-[22rem] max-w-full overflow-auto rounded-3xl bg-card p-5 text-sm text-card-foreground shadow-2xl ring-1 ring-border">
          <div className="flex items-center justify-between">
            <p className="font-display text-lg">Team draft panel</p>
            <Button variant="ghost" size="icon-sm" onClick={() => setOpen(false)} aria-label="Close">
              <X />
            </Button>
          </div>
          <p className="mt-1 text-muted-foreground">Only visible while DRAFT = true in src/config.ts.</p>
          <p className="mt-4 font-semibold">Words (captions excluded): {total} / 1,500–2,000</p>
          <ul className="mt-2 space-y-1">
            {counts.map((c) => {
              const good = c.words >= c.target[0] * 0.9 && c.words <= c.target[1] * 1.1;
              return (
                <li key={c.id} className="flex justify-between gap-2">
                  <a href={`#${c.id}`} className="hover:underline">
                    {c.title}
                  </a>
                  <span className={good ? "text-good" : "text-todo"}>
                    {c.words} <span className="text-muted-foreground">({c.target[0]}–{c.target[1]})</span>
                  </span>
                </li>
              );
            })}
          </ul>
          <p className="mt-4 font-semibold">Visuals: {figs} (target 8–12)</p>
          <p className="mt-4 font-semibold text-todo">Red items to edit: {todos.length}</p>
          <ol className="mt-2 list-decimal space-y-1.5 pl-5">
            {todos.map((t, i) => (
              <li key={i}>
                <button type="button" className="text-left hover:underline" onClick={() => t.scrollIntoView({ behavior: "smooth", block: "center" })}>
                  {(t.innerText || "").replace(/^TO EDIT( · [^\n]*)?\s*/i, "").slice(0, 90)}…
                </button>
              </li>
            ))}
          </ol>
          <p className="mt-4 flex items-center gap-1.5 font-semibold">
            <ClipboardCheck className="size-4" /> PO3 checklist
          </p>
          <ul className="mt-2 space-y-1 text-muted-foreground">
            <li>✓ 7 sections, in order, with the guide's headings</li>
            <li>✓ every visual captioned and referenced in the text</li>
            <li>✓ in-text citations + reference list</li>
            <li>✓ glossary pop-ups so the post is self-contained</li>
            <li>☐ someone outside the team reads it</li>
            <li>☐ final proofread, then DRAFT = false</li>
          </ul>
        </div>
      )}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="ml-auto flex items-center gap-2 rounded-full bg-foreground px-4 py-2.5 text-sm font-semibold text-background shadow-xl"
      >
        <PenLine className="size-4" />
        Draft
        <span className={cn("rounded-full px-2 py-0.5 text-xs", ok ? "bg-good text-white" : "bg-brand text-brand-foreground")}>{total || "…"} words</span>
        <span className="rounded-full bg-todo px-2 py-0.5 text-xs text-white dark:text-night">{todos.length} to edit</span>
      </button>
    </div>
  );
}
