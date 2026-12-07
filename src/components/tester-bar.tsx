import Link from "next/link";
import { ClipboardList, FlaskConical, LogOut, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { leaveDemo, testerReset } from "@/app/actions";
import { formatDate } from "@/core/time";
import { TesterSwitch } from "./tester-switch";
import { ThemeToggle } from "./theme-toggle";

/** Demo tools, not part of the product (DEMO-02, DEMO-04 to DEMO-06). Hidden when printing; scrolls away on phones. */
export function TesterBar({ today }: { today: string }) {
  return (
    <div className="relative z-40 border-b sm:sticky sm:top-0 border-border/60 bg-deep/95 backdrop-blur print:hidden">
      <div className="mx-auto flex h-12 max-w-5xl items-center gap-2 px-3 text-sm">
        <span
          className="hidden items-center gap-1.5 text-xs font-semibold tracking-wide text-muted-foreground uppercase sm:flex"
          title="Demo tools for testers, not part of the app"
        >
          <FlaskConical className="size-4" /> Demo
        </span>
        <TesterSwitch />
        <span className="hidden text-xs text-muted-foreground md:inline">Today: {formatDate(today)}</span>
        <div className="ml-auto flex items-center gap-0.5">
          <Button asChild size="sm" variant="ghost" aria-label="Replay onboarding" title="Go through sign-up again">
            <Link href="/patient/onboarding">
              <ClipboardList /> <span className="hidden lg:inline">Onboarding</span>
            </Link>
          </Button>
          <form action={testerReset}>
            <Button size="sm" variant="ghost" aria-label="Reset demo data" title="Restore the original demo data">
              <RotateCcw /> <span className="hidden sm:inline">Reset</span>
            </Button>
          </form>
          <form action={leaveDemo}>
            <Button size="sm" variant="ghost" aria-label="Back to the start screen" title="Choose again: Maya or yourself. This demo's entries are left behind.">
              <LogOut /> <span className="hidden lg:inline">Start screen</span>
            </Button>
          </form>
          <ThemeToggle />
        </div>
      </div>
    </div>
  );
}
