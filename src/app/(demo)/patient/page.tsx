import Link from "next/link";
import { redirect } from "next/navigation";
import { CalendarDays, ClipboardList, FileText, FlaskConical, Keyboard, ListChecks, Lock, Mic, Pencil, Send } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Logo, MoonMark, PatientShell, SoftCard, WeekDots } from "@/components/brand";
import { HomeWidget } from "@/components/checkin/home-widget";
import { HabitTile } from "@/components/habits/habit-tile";
import { TextSizeToggle } from "@/components/text-size-toggle";
import { dayStreak, weekMornings } from "@/core/checkin";
import { openTrial, trialStatus } from "@/core/habit-trials";
import { addDays, daysBetween, formatDateLong } from "@/core/time";
import { mainPatient, requireSession } from "@/db/queries";

export default async function PatientHome() {
  const session = await requireSession();
  const main = await mainPatient(session.id);
  const self = session.kind === "self";
  if (!main) {
    if (self) redirect("/patient/onboarding"); // started as themselves and hasn't signed up yet (DEMO-02)
    return <p className="p-8 text-center text-muted-foreground">Onboarding comes in the next prototype.</p>;
  }
  const { patient, nights } = main;
  const lastNight = addDays(session.today, -1);
  const logged = nights.some((n) => n.date === lastNight);
  const week = weekMornings(nights.map((n) => n.date), session.today);
  const daysToVisit = daysBetween(session.today, patient.visitDate);
  const streak = dayStreak(nights.map((n) => n.date), session.today);
  const trial = openTrial(main.trials);

  return (
    <PatientShell>
      <div className="flex items-center justify-between gap-3">
        <Logo />
        <Badge variant="outline" className="font-normal text-muted-foreground">
          <FlaskConical /> {self ? "Demo · your own diary" : "Demo · 8 weeks pre-filled"}
        </Badge>
      </div>

      {!logged ? (
        <>
          <p className="mt-6 text-[17px] text-muted-foreground sm:mt-10">Good morning</p>
          <h1 className="mt-1 font-display text-[32px] leading-[1.1] sm:mt-1.5 sm:text-[40px]">How did you sleep?</h1>

          <div className="flex flex-1 flex-col items-center justify-center gap-3 py-6 sm:gap-5 sm:py-10">
            <Link
              href="/patient/checkin?mode=voice"
              aria-label="Start talking about your night"
              className="flex size-[112px] items-center justify-center rounded-full bg-brand text-brand-foreground shadow-[0_0_0_10px_var(--card),0_0_0_20px_var(--surface-2)] transition-transform hover:scale-[1.03] active:scale-95 sm:size-[132px] sm:shadow-[0_0_0_14px_var(--card),0_0_0_28px_var(--surface-2)]"
            >
              <Mic className="size-11 sm:size-12" strokeWidth={2.2} />
            </Link>
            <div className="mt-4 text-center">
              <p className="font-semibold">Tap and talk for about 15 seconds</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Button asChild variant="outline" size="lg" className="h-14 rounded-2xl text-base">
              <Link href="/patient/checkin?mode=type">
                <Keyboard /> Type it
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="h-14 rounded-2xl text-base">
              <Link href="/patient/checkin?mode=quick">
                <ListChecks /> Tap answers
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="col-span-2 h-14 rounded-2xl text-base">
              <Link href="/patient/onboarding">
                <ClipboardList /> {self ? "Your sign-up answers" : "Sign-up tour"}
              </Link>
            </Button>
          </div>
        </>
      ) : (
        <>
          <MoonMark className="mt-8 size-12 sm:mt-12 sm:size-14" />
          <h1 className="mt-4 font-display text-[30px] leading-[1.1] sm:mt-6 sm:text-[36px]">Last night is saved.</h1>
          <div className="mt-6 space-y-3 sm:mt-8">
            <WeekDots week={week} streak={streak.days} />
            <Button asChild variant="ghost" size="lg" className="w-full">
              <Link href="/patient/checkin?mode=type">
                <Pencil /> Change last night&apos;s entry
              </Link>
            </Button>
          </div>
        </>
      )}

      <div className="mt-6 space-y-3 sm:mt-8">
        {!logged && <WeekDots week={week} streak={streak.days} />}
        {logged && (
          <SoftCard className="flex gap-3">
            <CalendarDays className="mt-0.5 size-5 shrink-0 text-primary" />
            <div className="text-[15px] leading-relaxed">
              <p>
                Visit with your primary care provider{" "}
                <strong>
                  {daysToVisit > 0
                    ? `in ${daysToVisit} day${daysToVisit === 1 ? "" : "s"}`
                    : daysToVisit === 0
                      ? "today"
                      : "done"}
                </strong>
                , {formatDateLong(patient.visitDate)}.
              </p>
              <p className="mt-1 flex items-start gap-1.5 text-sm text-muted-foreground">
                <Send className="mt-[3px] size-3.5 shrink-0" />
                <span>
                  {patient.sharedAt
                    ? "You approved sharing your Sleep Snapshot."
                    : "Not shared yet. You approve every share."}{" "}
                  <Link href="/patient/snapshot" className="font-semibold text-primary underline underline-offset-4">
                    {patient.sharedAt ? "See it" : "Review"}
                  </Link>
                </span>
              </p>
            </div>
          </SoftCard>
        )}
        <HabitTile trial={trial} status={trial ? trialStatus(trial, session.today, logged) : null} today={session.today} />
        <HomeWidget streakDays={streak.days} logged={logged} />
        <div className="flex flex-wrap justify-center">
          <Button asChild variant="link" className="text-muted-foreground">
            <Link href="/patient/snapshot">
              <FileText /> Your Sleep Snapshot
            </Link>
          </Button>
          <Button asChild variant="link" className="text-muted-foreground">
            <Link href="/patient/privacy">
              <Lock /> Privacy &amp; your data
            </Link>
          </Button>
          <TextSizeToggle />
        </div>
      </div>
    </PatientShell>
  );
}
