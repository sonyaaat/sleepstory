import { useEffect, useState } from "react";
import { Building2, GraduationCap, HeartHandshake, Lock, Stethoscope, Users, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type Node = { id: string; name: string; who: string; icon: LucideIcon; ring: "direct" | "indirect"; angle: number; how: string; gain: string; cost: string };

// Content comes from the team's stakeholder analysis, narrowed from chronic conditions to insomnia.
const NODES: Node[] = [
  {
    id: "patients",
    name: "Patients",
    who: "Students and young adults with insomnia",
    icon: GraduationCap,
    ring: "direct",
    angle: 200,
    how: "Log each night in the app, or try one habit card at a time.",
    gain: "A visit based on all their nights, and a way to see which habits help.",
    cost: "About a minute each morning, and trusting us with sensitive data.",
  },
  {
    id: "providers",
    name: "Primary care providers",
    who: "Family physicians and nurse practitioners",
    icon: Stethoscope,
    ring: "direct",
    angle: 20,
    how: "Read a one-page Sleep Snapshot before the visit.",
    gain: "A clearer basis for adjusting medication or referring to CBT-I.",
    cost: "They must trust the data and find a few minutes to read it.",
  },
  {
    id: "therapists",
    name: "CBT-I therapists",
    who: "Psychologists and other CBT-I providers",
    icon: HeartHandshake,
    ring: "indirect",
    angle: 305,
    how: "Receive referrals from primary care.",
    gain: "Better-informed referrals; the habit cards could support therapy homework.",
    cost: "None directly; more referrals could lengthen their waitlists.",
  },
  {
    id: "staff",
    name: "Clinic staff",
    who: "Medical office assistants",
    icon: Building2,
    ring: "indirect",
    angle: 105,
    how: "Would help patients get started and route incoming reports.",
    gain: "No new software: the Snapshot is a single page.",
    cost: "New tasks: onboarding patients and handling patient-generated data.",
  },
  {
    id: "family",
    name: "Family members",
    who: "Parents, partners, caregivers",
    icon: Users,
    ring: "indirect",
    angle: 150,
    how: "Often notice bad nights and help patients remember them.",
    gain: "Less need to be the patient's memory.",
    cost: "Habit changes, like screens off at night, can affect a shared home.",
  },
  {
    id: "privacy",
    name: "Privacy officers",
    who: "Under Ontario's PHIPA",
    icon: Lock,
    ring: "indirect",
    angle: 235,
    how: "Decide how sleep and medication data may be stored and shared.",
    gain: "A design that keeps data in Canada and shares only with consent.",
    cost: "A privacy review before any real use.",
  },
  {
    id: "funders",
    name: "Campus health clinic",
    who: "Our proposed first pilot site",
    icon: Building2,
    ring: "indirect",
    angle: 345,
    how: "Would fund a pilot and hand out the cards.",
    gain: "More useful visits for the same appointment time.",
    cost: "Hosting, maintenance and printing costs.",
  },
];

const STEP_SELECT = ["patients", "providers", "therapists"];

/** step 0: patients · 1: providers · 2: the indirect ring. Readers can still tap any circle. */
export function StakeholderMap({ step = 0 }: { step?: number }) {
  const [sel, setSel] = useState("patients");
  useEffect(() => setSel(STEP_SELECT[Math.min(step, 2)]), [step]);
  const focus = step >= 2 ? "indirect" : "direct";
  const node = NODES.find((n) => n.id === sel)!;
  return (
    <div className="grid gap-6 rounded-3xl bg-card p-4 ring-1 ring-border/60 sm:p-8 lg:grid-cols-[1.15fr_1fr] lg:items-center">
      <div className="relative mx-auto aspect-square w-full max-w-[30rem]">
        {/* rings */}
        <div className={cn("absolute inset-0 rounded-full border-2 border-dashed transition-all duration-500", focus === "indirect" ? "border-primary bg-primary/5 dark:border-brand dark:bg-brand/10" : "border-border")} />
        <div className={cn("absolute inset-[22%] rounded-full bg-brand-soft transition-all duration-500", focus === "direct" ? "ring-4 ring-brand" : "ring-2 ring-brand/40")} />
        <div className="absolute inset-[33%] flex items-center justify-center rounded-full bg-night text-center text-white shadow-lg">
          <span className="px-3 text-[0.7rem] leading-snug font-bold sm:text-sm">The months between visits</span>
        </div>
        <span className="absolute top-[23.5%] left-1/2 -translate-x-1/2 text-[0.6rem] font-bold tracking-wider text-muted-foreground uppercase sm:text-xs">Direct</span>
        <span className="absolute top-[2%] left-1/2 -translate-x-1/2 text-[0.6rem] font-bold tracking-wider text-muted-foreground uppercase sm:text-xs">Indirect</span>
        {NODES.map((n) => {
          const r = n.ring === "direct" ? 30 : 45; // % of the box from the centre
          const a = (n.angle * Math.PI) / 180;
          const Icon = n.icon;
          return (
            <button
              key={n.id}
              type="button"
              onClick={() => setSel(n.id)}
              onMouseEnter={() => setSel(n.id)}
              aria-pressed={sel === n.id}
              className={cn(
                "absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1 rounded-2xl px-1.5 py-1.5 text-center transition sm:px-2.5",
                n.ring !== focus && sel !== n.id && "opacity-45",
                sel === n.id ? "z-10 scale-110 bg-primary text-primary-foreground shadow-lg dark:bg-brand dark:text-brand-foreground" : "bg-card text-foreground ring-1 ring-border hover:ring-primary",
              )}
              style={{ left: `${50 + r * Math.cos(a)}%`, top: `${50 + r * Math.sin(a)}%` }}
            >
              <Icon className="size-4 sm:size-5" aria-hidden="true" />
              <span className="max-w-[5.5rem] text-[0.6rem] leading-tight font-bold sm:max-w-[7rem] sm:text-xs">{n.name}</span>
            </button>
          );
        })}
      </div>
      <div className="rounded-3xl bg-surface-2 p-5 sm:p-6" aria-live="polite">
        <p className="text-xs font-bold tracking-wider text-muted-foreground uppercase">{node.ring === "direct" ? "Direct stakeholder" : "Indirect stakeholder"}</p>
        <p className="mt-1 font-display text-2xl leading-tight">{node.name}</p>
        <p className="mt-1 text-[0.95rem] leading-snug text-muted-foreground">{node.who}</p>
        <dl className="mt-4 space-y-2">
          <Row label="Role" tone="border-primary dark:border-brand" labelTone="text-primary dark:text-brand" text={node.how} />
          <Row label="What they gain" tone="border-good" labelTone="text-good" text={node.gain} />
          <Row label="What it costs them" tone="border-warn-strong" labelTone="text-warn-foreground" text={node.cost} />
        </dl>
        <p className="mt-4 text-xs text-muted-foreground">Tap or hover a circle on the map.</p>
      </div>
    </div>
  );
}

function Row({ label, tone, labelTone, text }: { label: string; tone: string; labelTone: string; text: string }) {
  return (
    <div className={cn("rounded-2xl border-l-4 bg-card px-4 py-2.5 ring-1 ring-border/50", tone)}>
      <dt className={cn("text-[0.7rem] font-bold tracking-wider uppercase", labelTone)}>{label}</dt>
      <dd className="mt-0.5 text-base leading-snug font-medium">{text}</dd>
    </div>
  );
}
