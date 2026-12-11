import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowDown, ChevronLeft, ChevronRight, MousePointerClick } from "lucide-react";
import { cn } from "@/lib/utils";
import { figNumber, tableNumber, type FigId, type TableId } from "@/content/registry";

export function useMediaQuery(q: string) {
  const [match, setMatch] = useState(() => (typeof window !== "undefined" ? window.matchMedia(q).matches : true));
  useEffect(() => {
    const m = window.matchMedia(q);
    const on = () => setMatch(m.matches);
    m.addEventListener("change", on);
    return () => m.removeEventListener("change", on);
  }, [q]);
  return match;
}

type Step = { title?: ReactNode; body: ReactNode; tone?: string };

/** Smallest scale for a figure on a short screen (about 75% zoom); below this, text would get too small. */
const MIN_SCALE = 0.75;
/** On very short screens, after the caption has moved under the figure. */
const MIN_SCALE_SHORT = 0.66;

/**
 * Scroll-driven explorable: the figure sticks while short step cards scroll past, and each card switches
 * the figure to its state. Nobody can scroll past without seeing every state; scrolling up goes back.
 * On phones it becomes a stepper with Back / Next.
 * Step text counts toward the word total (data-prose); the figure and caption do not.
 */
export function Scrolly({
  id,
  table,
  caption,
  steps,
  graphic,
  graphicWidth = "wide",
  graphicIsText = true,
}: {
  id?: FigId;
  table?: TableId;
  caption?: ReactNode;
  steps: Step[];
  graphic: (step: number, go: (i: number) => void) => ReactNode;
  graphicWidth?: "wide" | "normal";
  /** Bare steppers only: false when the graphic just repeats the step cards, so its words are not counted twice. */
  graphicIsText?: boolean;
}) {
  const desktop = useMediaQuery("(min-width: 1024px) and (min-height: 640px)");
  // Without an id or table this is a "bare" stepper: plain text content, no number, and its words count.
  const bare = !id && !table;
  const label = id ? `Figure ${figNumber(id)}` : table ? `Table ${tableNumber(table)}` : "";
  const anchor = id ? `fig-${id}` : table ? `table-${table}` : undefined;
  const [step, setStep] = useState(0);
  const refs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    if (!desktop) return;
    const io = new IntersectionObserver((entries) => entries.forEach((e) => e.isIntersecting && setStep(Number((e.target as HTMLElement).dataset.step))), { rootMargin: "-48% 0px -48% 0px" });
    refs.current.forEach((r) => r && io.observe(r));
    return () => io.disconnect();
  }, [desktop, steps.length]);

  // The figure starts right under the text above it, then sticks centred in the viewport (below the 4rem top bar).
  // On shorter laptop screens the graphic is scaled down just enough that the whole figure (graphic, dots and
  // caption) fits on screen, the way a lower browser zoom would; it never scales up past its normal size.
  const figRef = useRef<HTMLDivElement | null>(null);
  const boxRef = useRef<HTMLDivElement | null>(null);
  const innerRef = useRef<HTMLDivElement | null>(null);
  const [stickyTop, setStickyTop] = useState(64);
  const [fit, setFit] = useState({ scale: 1, height: 0 });
  // On very short screens the caption moves under the figure (shown after the last step), so the graphic keeps a readable size.
  const capRef = useRef<HTMLElement | null>(null);
  const [capBelow, setCapBelow] = useState(false);
  // Space under the last step, so the figure keeps following until the last step has been read.
  const [lastPad, setLastPad] = useState(0);
  const maxPad = useRef(0);
  const tallest = useRef(0);
  useEffect(() => {
    if (!desktop || !figRef.current || !boxRef.current || !innerRef.current) return;
    const el = figRef.current;
    const box = boxRef.current;
    const inner = innerRef.current;
    const update = () => {
      const natural = inner.offsetHeight; // layout height, not affected by the transform
      const cap = capRef.current ? capRef.current.offsetHeight + 12 : 0;
      const capInside = !!capRef.current && el.contains(capRef.current);
      const base = el.offsetHeight - box.offsetHeight - (capInside ? cap : 0); // dots and hint stay full size
      const room = window.innerHeight - 64 - 24 - 8;
      tallest.current = Math.max(tallest.current, natural);
      const below = cap > 0 && base + cap + tallest.current * MIN_SCALE > room;
      setCapBelow(below);
      const rest = base + (below ? 0 : cap);
      const scale = natural ? Math.min(1, Math.max(below ? MIN_SCALE_SHORT : MIN_SCALE, (room - rest) / natural)) : 1;
      setFit((f) => (Math.abs(f.scale - scale) < 0.005 && f.height === natural ? f : { scale, height: natural }));
      const shown = rest + natural * scale;
      const top = Math.max(64, Math.round(64 + (window.innerHeight - 64 - shown - 24) / 2));
      const lastCard = refs.current[steps.length - 1]?.firstElementChild as HTMLElement | null | undefined;
      const need = top + shown + 24 - window.innerHeight / 2 - (lastCard ? lastCard.offsetHeight / 2 : 0) + (below ? cap : 0);
      maxPad.current = Math.max(maxPad.current, Math.ceil(need), Math.round(window.innerHeight * 0.22));
      setLastPad(maxPad.current);
      setStickyTop(top);
    };
    const ro = new ResizeObserver(update);
    ro.observe(el);
    ro.observe(inner);
    const onResize = () => {
      tallest.current = 0;
      maxPad.current = 0;
      update();
    };
    window.addEventListener("resize", onResize);
    update();
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", onResize);
    };
  }, [desktop, steps.length]);

  // Desktop: the graphic sits in a box sized to its scaled height. Phones: no scaling.
  const fitted = (node: ReactNode) =>
    desktop ? (
      <div ref={boxRef} style={{ height: fit.height ? fit.height * fit.scale : undefined }}>
        <div
          ref={innerRef}
          style={{
            transform: fit.scale < 1 ? `scale(${fit.scale})` : undefined,
            transformOrigin: "top center",
          }}
        >
          {node}
        </div>
      </div>
    ) : (
      node
    );

  const go = (i: number) => {
    const k = Math.max(0, Math.min(steps.length - 1, i));
    if (desktop) refs.current[k]?.scrollIntoView({ behavior: "smooth", block: "center" });
    else setStep(k);
  };

  const dots = (
    <div className="no-print flex items-center justify-center gap-2" role="tablist" aria-label="Steps">
      {steps.map((_, i) => (
        <button
          key={i}
          role="tab"
          aria-selected={step === i}
          aria-label={`Step ${i + 1}`}
          onClick={() => go(i)}
          className={cn("h-2.5 rounded-full transition-all", step === i ? "w-8 bg-primary dark:bg-brand" : i < step ? "w-2.5 bg-primary/50 dark:bg-brand/50" : "w-2.5 bg-border")}
        />
      ))}
      <span className="ml-2 text-xs font-semibold text-muted-foreground">
        {step + 1} / {steps.length}
      </span>
    </div>
  );

  const captionEl = (
    <figcaption ref={capRef} className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
      <span className="font-bold text-foreground">{label}.</span> {caption}
    </figcaption>
  );

  const figure = bare ? (
    <div>
      <div data-prose={graphicIsText ? "" : undefined}>{fitted(graphic(step, go))}</div>
      <div className="mt-4">{dots}</div>
    </div>
  ) : (
    <figure id={anchor} data-figure className="scroll-mt-24">
      {fitted(graphic(step, go))}
      <div className="mt-4">{dots}</div>
      {!(desktop && capBelow) && captionEl}
    </figure>
  );

  const card = (s: Step, i: number, active: boolean) => (
    <div
      className={cn("rounded-3xl border-l-4 bg-card p-5 shadow-sm ring-1 ring-border/60 transition-all duration-500 sm:p-6", s.tone ?? "border-brand", active ? "opacity-100 shadow-lg" : "opacity-35")}
    >
      <p className="text-xs font-bold tracking-wider text-muted-foreground uppercase">
        Step {i + 1} of {steps.length}
      </p>
      {s.title && <p className="mt-1 text-lg leading-snug font-bold">{s.title}</p>}
      <div className="prose-post mt-2 text-[1rem]! leading-relaxed" data-prose>
        {s.body}
      </div>
    </div>
  );

  if (!desktop)
    return (
      <div className="mx-auto my-10 max-w-2xl px-4">
        {bare ? (
          <div>
            <div data-prose={graphicIsText ? "" : undefined}>{graphic(step, go)}</div>
            <div className="mt-4">{dots}</div>
          </div>
        ) : (
          <figure id={anchor} data-figure className="scroll-mt-24">
            {graphic(step, go)}
            <div className="mt-4">{dots}</div>
          </figure>
        )}
        <div className="mt-4">{card(steps[step], step, true)}</div>
        <div className="no-print mt-3 flex items-center justify-between">
          <button
            type="button"
            onClick={() => go(step - 1)}
            disabled={step === 0}
            className="flex items-center gap-1 rounded-full px-4 py-2 text-sm font-semibold ring-1 ring-border disabled:opacity-30"
          >
            <ChevronLeft className="size-4" /> Back
          </button>
          <button
            type="button"
            onClick={() => go(step + 1)}
            disabled={step === steps.length - 1}
            className="flex items-center gap-1 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-30 dark:bg-brand dark:text-brand-foreground"
          >
            Next <ChevronRight className="size-4" />
          </button>
        </div>
        {!bare && (
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            <span className="font-bold text-foreground">{label}.</span> {caption}
          </p>
        )}
      </div>
    );

  return (
    <div className={cn("mx-auto my-6 grid gap-10 px-6", graphicWidth === "wide" ? "max-w-7xl grid-cols-[minmax(0,22rem)_minmax(0,1fr)]" : "max-w-6xl grid-cols-[minmax(0,24rem)_minmax(0,1fr)]")}>
      <div>
        {steps.map((s, i) => (
          <div
            key={i}
            ref={(el) => void (refs.current[i] = el)}
            data-step={i}
            className={cn("flex min-h-[68vh] items-center", i === 0 && "min-h-[50vh] items-start pt-[8vh]", i === steps.length - 1 && "pb-[22vh]")}
            style={i === steps.length - 1 && lastPad ? { paddingBottom: lastPad } : undefined}
          >
            <button type="button" onClick={() => go(i)} className="w-full cursor-default text-left">
              {card(s, i, step === i)}
            </button>
          </div>
        ))}
      </div>
      <div className="flex min-w-0 flex-col">
        <div className="flex-1">
          <div className="sticky max-h-[calc(100vh-4rem)] overflow-hidden py-3" style={{ top: stickyTop }}>
            <div ref={figRef} className="w-full">
              {figure}
              {step === 0 && (
                <p className="no-print mt-2 flex items-center justify-center gap-1.5 text-xs font-semibold text-muted-foreground">
                  <ArrowDown className="size-3.5 animate-bounce" /> Scroll to go through every step, or <MousePointerClick className="size-3.5" /> use the dots
                </p>
              )}
            </div>
          </div>
        </div>
        {!bare && capBelow && (
          <p ref={(el) => void (capRef.current = el)} className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            <span className="font-bold text-foreground">{label}.</span> {caption}
          </p>
        )}
      </div>
    </div>
  );
}
