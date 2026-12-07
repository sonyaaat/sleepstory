"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ChevronRight, Loader2, Moon, UserRound } from "lucide-react";
import { startAsMaya, startAsMyself } from "@/app/actions";
import { Logo, MoonMark, PatientShell } from "@/components/brand";

const CHOICE =
  "flex w-full items-center gap-4 rounded-3xl bg-card p-5 text-left text-card-foreground ring-1 ring-border/60 transition-colors hover:bg-surface-2 focus-visible:ring-2 focus-visible:ring-brand focus-visible:outline-none disabled:opacity-60";

/**
 * The start screen (DEMO-01, DEMO-02). Starting a session sets a cookie, which needs a server action,
 * so both choices are buttons. A tester who already has a session is sent back into it.
 */
export function StartScreen({ hasSession }: { hasSession: boolean }) {
  const router = useRouter();
  const [starting, setStarting] = useState<"maya" | "self" | null>(null);
  const [, startTransition] = useTransition();

  useEffect(() => {
    if (hasSession) router.replace("/patient");
  }, [hasSession, router]);

  if (hasSession) {
    return (
      <main className="flex min-h-dvh items-center justify-center" aria-busy="true">
        <MoonMark className="size-16 animate-pulse" />
      </main>
    );
  }

  const start = (who: "maya" | "self") => {
    setStarting(who);
    startTransition(async () => {
      await (who === "maya" ? startAsMaya() : startAsMyself());
    });
  };

  return (
    <PatientShell className="min-h-dvh">
      <Logo />
      <h1 className="mt-10 font-display text-[32px] leading-[1.1] sm:mt-14 sm:text-[40px]">How do you want to try it?</h1>
      <p className="mt-3 text-[17px] leading-relaxed text-muted-foreground">
        A one-minute morning check-in, and a one-page summary for your primary care provider.
      </p>

      <div className="mt-8 space-y-3">
        <button type="button" className={CHOICE} disabled={starting !== null} onClick={() => start("maya")}>
          <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-brand text-brand-foreground">
            {starting === "maya" ? <Loader2 className="size-6 animate-spin" /> : <Moon className="size-6" />}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-lg font-semibold">Start as Maya</span>
            <span className="block text-[15px] leading-snug text-muted-foreground">
              A made-up student with 8 weeks of sleep diary. Every screen has something to show right away.
            </span>
          </span>
          <ChevronRight className="size-5 shrink-0 text-muted-foreground" />
        </button>
        <button type="button" className={CHOICE} disabled={starting !== null} onClick={() => start("self")}>
          <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-surface-2">
            {starting === "self" ? <Loader2 className="size-6 animate-spin" /> : <UserRound className="size-6" />}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-lg font-semibold">Start as myself</span>
            <span className="block text-[15px] leading-snug text-muted-foreground">
              Sign up with your own answers and start an empty diary. Nothing is filled in for you.
            </span>
          </span>
          <ChevronRight className="size-5 shrink-0 text-muted-foreground" />
        </button>
      </div>

      <p className="mt-6 text-sm leading-relaxed text-muted-foreground">
        Course prototype, not a medical device. Use a nickname.
      </p>
    </PatientShell>
  );
}
