import { useEffect, useRef, useState, type ReactNode } from "react";
import { PenLine, X, ZoomIn } from "lucide-react";
import { cn } from "@/lib/utils";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { refById } from "@/content/refs";
import { figNumber, GLOSSARY, tableNumber, type FigId, type TableId } from "@/content/registry";
import { SECTIONS } from "@/config";

/** Fades content in once it scrolls into view. Content is always in the DOM (print, search, screen readers). */
export function Reveal({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={cn("reveal", inView && "is-in", className)} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  );
}

/** One of the seven required sections. The heading text matches the PO3 guide exactly. */
export function Section({ id, kicker, lede, children }: { id: (typeof SECTIONS)[number]["id"]; kicker: string; lede?: ReactNode; children: ReactNode }) {
  const s = SECTIONS.find((x) => x.id === id)!;
  return (
    <section id={id} data-section={id} className="relative scroll-mt-20 py-16 sm:py-24">
      <Reveal className="mx-auto max-w-2xl px-4 sm:px-6">
        <p className="flex items-center gap-3 text-sm font-semibold tracking-wide text-muted-foreground uppercase">
          <span className="flex size-8 items-center justify-center rounded-full bg-brand font-display text-base text-brand-foreground">{s.n}</span>
          {kicker}
        </p>
        <h2 className="mt-4 font-display text-4xl leading-tight sm:text-5xl">
          {s.n}. {s.title}
        </h2>
        {lede && <p className="mt-4 text-xl leading-relaxed text-muted-foreground">{lede}</p>}
      </Reveal>
      <div className="mt-8 sm:mt-10">{children}</div>
    </section>
  );
}

/** Reading column. data-prose marks the words that count toward the 1,500–2,000 word limit. */
export function Prose({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <Reveal className={cn("prose-post mx-auto max-w-2xl px-4 sm:px-6", className)}>
      <div data-prose>{children}</div>
    </Reveal>
  );
}

export function H3({ children }: { children: ReactNode }) {
  return <h3 className="mt-10 mb-3 text-xl font-bold tracking-tight first:mt-0 sm:text-2xl">{children}</h3>;
}

/** A numbered, captioned visual. Captions don't count toward the word total. */
export function Figure({
  id,
  table,
  caption,
  children,
  width = "wide",
  className,
}: {
  id?: FigId;
  table?: TableId;
  caption: ReactNode;
  children: ReactNode;
  width?: "text" | "wide" | "full";
  className?: string;
}) {
  const label = id ? `Figure ${figNumber(id)}` : `Table ${tableNumber(table!)}`;
  const anchor = id ? `fig-${id}` : `table-${table}`;
  const max = width === "text" ? "max-w-2xl" : width === "wide" ? "max-w-5xl" : "max-w-7xl";
  return (
    <Reveal className={cn("mx-auto my-12 px-4 sm:px-6", max, className)}>
      <figure id={anchor} data-figure className="scroll-mt-24">
        {children}
        <figcaption className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          <span className="font-bold text-foreground">{label}.</span> {caption}
        </figcaption>
      </figure>
    </Reveal>
  );
}

export function FigRef({ id, children }: { id: FigId; children?: ReactNode }) {
  return (
    <a href={`#fig-${id}`} className="font-semibold whitespace-nowrap underline decoration-2 underline-offset-4">
      {children ?? `Figure ${figNumber(id)}`}
    </a>
  );
}

export function TableRef({ id }: { id: TableId }) {
  return (
    <a href={`#table-${id}`} className="font-semibold whitespace-nowrap underline decoration-2 underline-offset-4">
      Table {tableNumber(id)}
    </a>
  );
}

/** In-text APA citation, e.g. (Morin et al., 2024). Several ids are joined with semicolons. */
export function Cite({ ids, bare }: { ids: string; bare?: boolean }) {
  const list = ids.split(",").map((s) => refById[s.trim()]);
  const inner = list.map((r, i) => (
    <span key={r.id}>
      {i > 0 && "; "}
      <a href={`#ref-${r.id}`} className="no-underline! hover:underline!">
        {r.cite}
      </a>
    </span>
  ));
  return <span className="whitespace-normal text-muted-foreground">{bare ? inner : <>({inner})</>}</span>;
}

/** A defined term: dotted underline, tap or hover for a plain-language definition (keeps the post self-contained). */
export function Term({ k, children }: { k: keyof typeof GLOSSARY; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          onMouseEnter={() => setOpen(true)}
          onMouseLeave={() => setOpen(false)}
          className="cursor-help rounded-sm text-left font-[inherit] underline decoration-primary/50 decoration-dotted decoration-2 underline-offset-4 dark:decoration-brand/70"
        >
          {children}
        </button>
      </PopoverTrigger>
      <PopoverContent side="top" className="w-72 rounded-2xl p-4 text-sm leading-relaxed" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
        <p className="font-bold">{children}</p>
        <p className="text-muted-foreground">{GLOSSARY[k]}</p>
      </PopoverContent>
    </Popover>
  );
}

/** Red "still to edit" marker. Anything unconfirmed or owned by teammates goes in one of these. */
export function Todo({ children, who, block }: { children: ReactNode; who?: string; block?: boolean }) {
  const label = (
    <span className="mr-1.5 inline-flex items-center gap-1 rounded-full bg-todo px-2 py-0.5 align-[2px] text-[0.65rem] font-bold tracking-wider text-white uppercase dark:text-night">
      <PenLine className="size-3" aria-hidden="true" />
      To edit{who ? ` · ${who}` : ""}
    </span>
  );
  if (block)
    return (
      <div data-todo className="my-4 rounded-2xl border-2 border-dashed border-todo bg-todo-soft p-4 text-[0.95rem] leading-relaxed text-todo">
        {label}
        {children}
      </div>
    );
  return (
    <span data-todo className="rounded-md bg-todo-soft px-1 text-todo">
      {label}
      {children}
    </span>
  );
}

/** Image that opens full-size on tap, so small screenshots and handwritten notes stay readable. */
export function Zoomable({ src, alt, className }: { src: string; alt: string; className?: string }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="group relative block w-full cursor-zoom-in" aria-label={`Enlarge: ${alt}`}>
        <img src={src} alt={alt} loading="lazy" className={className} />
        <span className="no-print absolute right-2 bottom-2 flex size-8 items-center justify-center rounded-full bg-black/55 text-white opacity-0 transition group-hover:opacity-100">
          <ZoomIn className="size-4" />
        </span>
      </button>
      {open && (
        <div role="dialog" aria-label={alt} className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 p-4" onClick={() => setOpen(false)}>
          <img src={src} alt={alt} className="max-h-full max-w-full rounded-xl object-contain" />
          <button type="button" className="absolute top-4 right-4 flex size-10 items-center justify-center rounded-full bg-white/15 text-white" aria-label="Close">
            <X />
          </button>
        </div>
      )}
    </>
  );
}

export const img = (name: string) => `./img/${name}.webp`;

/** Small "source" chip used inside figures: who or what a piece of evidence came from. */
export function SourceChip({ kind, children }: { kind: "interview" | "partner" | "literature" | "peer" | "demoday" | "ta"; children: ReactNode }) {
  const tone = {
    interview: "bg-sky-100 text-sky-800 dark:bg-sky-400/15 dark:text-sky-200",
    partner: "bg-amber-100 text-amber-800 dark:bg-amber-400/15 dark:text-amber-200",
    literature: "bg-violet-100 text-violet-800 dark:bg-violet-400/15 dark:text-violet-200",
    peer: "bg-teal-100 text-teal-800 dark:bg-teal-400/15 dark:text-teal-200",
    demoday: "bg-rose-100 text-rose-800 dark:bg-rose-400/15 dark:text-rose-200",
    ta: "bg-indigo-100 text-indigo-800 dark:bg-indigo-400/15 dark:text-indigo-200",
  }[kind];
  return <span className={cn("inline-flex items-center rounded-full px-2 py-0.5 text-[0.7rem] font-semibold", tone)}>{children}</span>;
}
