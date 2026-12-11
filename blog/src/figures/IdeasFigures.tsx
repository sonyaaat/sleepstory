import { Check, Minus, Smartphone, Layers, Link2 } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { img, Zoomable } from "@/components/blog/primitives";
import { Phone } from "@/components/blog/PhoneFrame";
import { INSIGHTS } from "@/figures/AffinityBoard";
import { cn } from "@/lib/utils";

type Point = { lead: string; more: string };
type Side = { oneLine: string; strengths: Point[]; weaknesses: Point[]; insights: number[] };

const TECH: Side = {
  oneLine: "Tell the app about your night. Your provider gets a one-page Sleep Snapshot.",
  strengths: [
    { lead: "About a minute a night", more: "by voice, typing or taps" },
    { lead: "One page for the provider", more: "every number is calculated by code" },
    { lead: "The patient stays in control", more: "checks every AI answer, decides what is shared" },
  ],
  weaknesses: [
    { lead: "Needs a daily habit", more: "months of use are untested" },
    { lead: "The AI can misread a story", more: "and it works in English only" },
    { lead: "Sensitive data", more: "needs a privacy review before real use" },
  ],
  insights: [0, 1, 2, 4],
};

const CARDS: Side = {
  oneLine: "Pick one small habit, track it with stickers, and bring it to the visit.",
  strengths: [
    { lead: "No phone, account or data", more: "cheap to print and easy to start" },
    { lead: "Advice becomes action", more: "one small, concrete step at a time" },
    { lead: "The patient chooses", more: "coloured stickers show progress at a glance" },
  ],
  weaknesses: [
    { lead: "The provider sees only what is brought", more: "no data between visits" },
    { lead: "Also self-report", more: "like the app" },
    { lead: "Stickers can feel like extra work", more: "for some people" },
  ],
  insights: [2, 3],
};

function List({ title, items, good }: { title: string; items: Point[]; good: boolean }) {
  const Icon = good ? Check : Minus;
  return (
    <div className={cn("rounded-2xl p-4 ring-1", good ? "bg-good/8 ring-good/25" : "bg-warn ring-warn-foreground/20")}>
      <p className={cn("mb-2.5 text-xs font-bold tracking-wider uppercase", good ? "text-good" : "text-warn-foreground")}>{title}</p>
      <ul className="space-y-2.5">
        {items.map((x) => (
          <li key={x.lead} className="flex gap-2.5">
            <span className={cn("mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full", good ? "bg-good text-good-on" : "bg-warn-strong text-warn-on")}>
              <Icon className="size-3" />
            </span>
            <span className="leading-snug">
              <span className="block text-base font-bold">{x.lead}</span>
              <span className="text-sm text-muted-foreground">{x.more}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function SideView({ side, media, label }: { side: Side; media: React.ReactNode; label: string }) {
  return (
    <div className="grid gap-5 md:grid-cols-[11rem_1fr] md:items-start">
      {media}
      <div>
        <p className="text-xs font-bold tracking-wider text-muted-foreground uppercase">{label}</p>
        <p className="mt-1 text-xl leading-snug font-bold">{side.oneLine}</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <List title="Strengths" items={side.strengths} good />
          <List title="Weaknesses" items={side.weaknesses} good={false} />
        </div>
        <p className="mt-4 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
          <span className="mr-1 font-bold tracking-wider uppercase">Answers insights</span>
          {side.insights.map((i) => (
            <span key={i} className="rounded-full bg-primary/10 px-2.5 py-1 font-semibold text-primary dark:bg-brand/15 dark:text-brand">
              {i + 1}. {INSIGHTS[i]}
            </span>
          ))}
        </p>
      </div>
    </div>
  );
}

const TABS = ["tech", "cards", "both"];

/** step 0: the app · 1: the cards · 2: used together. */
export function Compare({ step = 0, go }: { step?: number; go?: (i: number) => void }) {
  const trigger = "h-9 flex-none rounded-full px-4 data-active:bg-primary data-active:text-primary-foreground dark:data-active:bg-brand dark:data-active:text-brand-foreground";
  return (
    <div className="rounded-3xl bg-card p-4 ring-1 ring-border/60 sm:p-6">
      <Tabs value={TABS[step]} onValueChange={(v) => go?.(TABS.indexOf(v))}>
        <TabsList className="h-auto flex-wrap gap-1 rounded-full bg-muted p-1 group-data-horizontal/tabs:h-auto">
          <TabsTrigger value="tech" className={trigger}>
            <Smartphone /> SleepSnap app
          </TabsTrigger>
          <TabsTrigger value="cards" className={trigger}>
            <Layers /> Sleep Habit Cards
          </TabsTrigger>
          <TabsTrigger value="both" className={trigger}>
            <Link2 /> Used together
          </TabsTrigger>
        </TabsList>

        <TabsContent value="tech" className="mt-6">
          <SideView side={TECH} label="Tech solution" media={<Phone src={img("final-home-after")} alt="SleepSnap home screen: How did you sleep? with a microphone button" className="mx-auto w-40 md:w-full" />} />
        </TabsContent>

        <TabsContent value="cards" className="mt-6">
          <SideView
            side={CARDS}
            label="Non-tech solution"
            media={
              <div className="mx-auto w-40 md:w-full">
                {["caffeine", "blue", "wake"].map((id, i) => (
                  <div key={id} className={cn("relative overflow-hidden rounded-lg shadow-lg", i > 0 && "-mt-[62%]", i === 1 && "ml-4", i === 2 && "ml-8")} style={{ zIndex: i }}>
                    <Zoomable src={img(`deck/${id}-front`)} alt={`A Sleep Habit Card from the final deck (${id})`} className="w-full" />
                  </div>
                ))}
              </div>
            }
          />
        </TabsContent>

        <TabsContent value="both" className="mt-6">
          <p className="text-xl leading-snug font-bold">The cards suggest a change. The app shows whether sleep changed.</p>
          <ol className="mt-5 grid gap-3 md:grid-cols-4">
            {[
              { t: "Pick a card", d: "e.g. Block Blue Light", tag: "Cards", icon: Layers },
              { t: "Try it for 14 days", d: "stickers on paper, or ticks in the app", tag: "Cards + app", icon: Link2 },
              { t: "See if sleep changed", d: "nights with and without the habit: “linked, not proof”", tag: "App", icon: Smartphone },
              { t: "Talk it through", d: "cards tried, next to the sleep diary", tag: "Visit", icon: Check },
            ].map((x, i) => (
              <li key={x.t} className="relative rounded-2xl bg-surface-2 p-4 ring-1 ring-border/60">
                <span className="text-[0.7rem] font-bold tracking-wider text-muted-foreground uppercase">{x.tag}</span>
                <p className="mt-1.5 flex items-center gap-2 text-base leading-snug font-bold">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-brand text-sm text-brand-foreground">{i + 1}</span>
                  {x.t}
                </p>
                <p className="mt-1.5 text-sm text-muted-foreground">{x.d}</p>
              </li>
            ))}
          </ol>
          <p className="mt-4 rounded-2xl border-l-4 border-brand bg-brand-soft px-4 py-3 text-base">
            <b>Each still works alone:</b> the cards need no phone, and the app needs no cards.
          </p>
        </TabsContent>
      </Tabs>
    </div>
  );
}
