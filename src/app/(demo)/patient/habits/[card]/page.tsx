// One habit card (HAB-08), front and back like the paper deck: what to do, why it may help, tips and the
// source. Starting it asks for a plan in the "After ___, I'll ___" form. A QR code on a paper card can open
// this page directly.

import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { PatientShell, SoftCard } from "@/components/brand";
import { StartCardForm } from "@/components/habits/card-actions";
import { CardBadge } from "@/components/habits/card-look";
import { TRIAL_DAYS, cardById, isCardId } from "@/core/habit-cards";
import { openTrial, trialDay } from "@/core/habit-trials";
import { mainPatient, requireSession } from "@/db/queries";

export default async function HabitCardPage({
  params,
  searchParams,
}: {
  params: Promise<{ card: string }>;
  searchParams: Promise<{ from?: string }>;
}) {
  const { card: id } = await params;
  const { from } = await searchParams;
  if (!isCardId(id)) notFound();
  const card = cardById(id);
  const session = await requireSession();
  const main = await mainPatient(session.id);
  if (!main) redirect("/patient");
  const open = openTrial(main.trials);

  return (
    <PatientShell>
      <Link href="/patient/habits" className="self-start font-semibold text-primary underline underline-offset-4">
        Back
      </Link>
      <div className="mt-4 flex items-center gap-3 sm:mt-6">
        <CardBadge card={card.id} className="size-12 rounded-2xl [&>svg]:size-6" />
        <h1 className="font-display text-[30px] leading-[1.1] sm:text-[36px]">{card.title}</h1>
      </div>
      <p className="mt-4 text-[19px] leading-snug font-semibold">{card.action}</p>

      <SoftCard className="mt-5">
        <h2 className="font-semibold">Why it may help</h2>
        <p className="mt-1 text-[15px] leading-relaxed text-muted-foreground">{card.why}</p>
        <h2 className="mt-4 font-semibold">Tips</h2>
        <ul className="mt-1 list-disc space-y-1 pl-5 text-[15px] leading-relaxed text-muted-foreground">
          {card.tips.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
        <p className="mt-4 text-xs text-muted-foreground">
          {card.source ? `Source: ${card.source}` : "A tip from our habit card deck."}
        </p>
      </SoftCard>

      {open ? (
        <SoftCard className="mt-4 text-[15px] leading-relaxed">
          {open.card === card.id ? (
            <>
              You&apos;re trying this card: day {trialDay(open, session.today)} of {TRIAL_DAYS}.{" "}
            </>
          ) : (
            <>One card at a time. You&apos;re trying {cardById(open.card).title}. </>
          )}
          <Link href="/patient/habits" className="font-semibold text-primary underline underline-offset-4">
            See your days
          </Link>
        </SoftCard>
      ) : (
        <StartCardForm card={card.id} plan={card.plan} source={from === "diary" ? "diary" : "self"} />
      )}
    </PatientShell>
  );
}
