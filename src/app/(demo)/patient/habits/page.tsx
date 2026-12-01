// Habit cards (HAB-08): the card being tried with its sticker calendar and result, suggestions from the
// patient's own diary, the whole deck, and the cards tried before. One card at a time, 14 days each.

import Link from "next/link";
import { redirect } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { PatientShell, SoftCard } from "@/components/brand";
import { FinishCardForm, StopCardButton } from "@/components/habits/card-actions";
import { CardBadge } from "@/components/habits/card-look";
import { StickerCalendar } from "@/components/habits/sticker-calendar";
import { TrialResultView } from "@/components/habits/trial-result";
import { HABIT_CARDS, TRIAL_DAYS, cardById, type CardId } from "@/core/habit-cards";
import {
  cardLines,
  diarySuggestions,
  openTrial,
  resultPhrase,
  trialDay,
  trialResult,
  trialStatus,
  type HabitTrial,
  type TrialStatus,
} from "@/core/habit-trials";
import type { Night } from "@/core/schema";
import { addDays, formatDate } from "@/core/time";
import { mainPatient, requireSession } from "@/db/queries";

const OUTCOME: Partial<Record<TrialStatus, string>> = { kept: "kept", not_kept: "not kept", stopped: "stopped" };

export default async function HabitCardsPage() {
  const session = await requireSession();
  const main = await mainPatient(session.id);
  if (!main) redirect("/patient");
  const { nights, trials } = main;
  const today = session.today;
  const lastNightLogged = nights.some((n) => n.date === addDays(today, -1));
  const open = openTrial(trials);
  const suggestions = diarySuggestions(nights, trials, today);
  const tried = cardLines(
    trials.filter((t) => t.outcome),
    nights,
    today,
    "0000-01-01",
  ).reverse();

  return (
    <PatientShell>
      <Link href="/patient" className="self-start font-semibold text-primary underline underline-offset-4">
        Back
      </Link>
      <h1 className="mt-4 font-display text-[30px] leading-[1.1] sm:mt-6 sm:text-[36px]">Habit cards</h1>
      <p className="mt-2 text-[17px] text-muted-foreground">
        Try one small change for {TRIAL_DAYS} days. SleepSnap compares your sleep with the 2 weeks before.
      </p>

      {open && <OpenCard trial={open} status={trialStatus(open, today, lastNightLogged)} nights={nights} today={today} />}

      {suggestions.length > 0 && (
        <section className="mt-8">
          <h2 className="font-semibold">From your diary</h2>
          <ul className="mt-3 space-y-2">
            {suggestions.map((s) => (
              <li key={s.card}>
                <CardRow
                  card={s.card}
                  href={`/patient/habits/${s.card}?from=diary`}
                  line={`Worse nights often followed “${s.habitLabel}” (${s.nights} nights)`}
                />
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="mt-8">
        <h2 className="font-semibold">All cards</h2>
        <ul className="mt-3 space-y-2">
          {HABIT_CARDS.map((c) => (
            <li key={c.id}>
              <CardRow card={c.id} href={`/patient/habits/${c.id}`} line={c.action} />
            </li>
          ))}
        </ul>
      </section>

      {tried.length > 0 && (
        <section className="mt-8">
          <h2 className="font-semibold">Cards you tried</h2>
          <ul className="mt-3 space-y-2">
            {tried.map((c) => (
              <li key={c.startDate} className="flex items-start gap-3 rounded-3xl bg-card p-4 text-card-foreground ring-1 ring-border/60">
                <CardBadge card={c.card} className="size-10 rounded-xl [&>svg]:size-5" />
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">{c.title}</span>
                  <span className="block text-sm text-muted-foreground tabular-nums">
                    {formatDate(c.startDate)} – {formatDate(c.endDate)} · {OUTCOME[c.status]}
                  </span>
                  <span className="mt-1 block text-sm">{resultPhrase(c.result)}</span>
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </PatientShell>
  );
}

function OpenCard({ trial, status, nights, today }: { trial: HabitTrial; status: TrialStatus; nights: Night[]; today: string }) {
  const card = cardById(trial.card);
  const day = trialDay(trial, today);
  return (
    <SoftCard className="mt-6">
      <div className="flex items-center gap-3">
        <CardBadge card={card.id} className="size-11 rounded-2xl [&>svg]:size-5" />
        <div className="min-w-0 flex-1">
          <Link href={`/patient/habits/${card.id}`} className="font-semibold underline-offset-4 hover:underline">
            {card.title}
          </Link>
          <p className="text-sm text-muted-foreground">
            {status === "review" ? `${TRIAL_DAYS} days done` : day === 0 ? "Starts tonight" : `Day ${day} of ${TRIAL_DAYS}`}
          </p>
        </div>
      </div>
      {trial.plan && <p className="mt-4 rounded-2xl bg-surface-2 px-4 py-3 text-[15px] leading-snug">“{trial.plan}”</p>}
      <div className="mt-4">
        <StickerCalendar trial={trial} nights={nights} today={today} />
      </div>
      <div className="mt-5 border-t border-border/60 pt-4">
        <TrialResultView r={trialResult(trial, nights, today)} />
      </div>
      {status === "review" ? (
        <FinishCardForm />
      ) : (
        <div className="mt-3 -ml-2">
          <StopCardButton />
        </div>
      )}
    </SoftCard>
  );
}

function CardRow({ card, href, line }: { card: CardId; href: string; line: string }) {
  return (
    <Link
      href={href}
      className="flex items-center gap-3 rounded-3xl bg-card p-4 text-card-foreground ring-1 ring-border/60 transition-colors hover:bg-surface-2 focus-visible:ring-2 focus-visible:ring-brand focus-visible:outline-none"
    >
      <CardBadge card={card} className="size-10 rounded-xl [&>svg]:size-5" />
      <span className="min-w-0 flex-1">
        <span className="block font-semibold">{cardById(card).title}</span>
        <span className="block text-sm leading-snug text-muted-foreground">{line}</span>
      </span>
      <ChevronRight className="size-5 shrink-0 text-muted-foreground" />
    </Link>
  );
}
