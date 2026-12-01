// The patient's own view of the Sleep Snapshot (VIS-04, PRIV-04): exactly what the provider sees, with
// Approve & share or Stop sharing, and a PDF to bring to the visit. Same page as the provider's, same data.

import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ShareControls } from "@/components/snapshot/share-controls";
import { SleepSnapshot } from "@/components/snapshot/sleep-snapshot";
import { PrintButton } from "@/components/snapshot/view-tracker";
import { buildSnapshot } from "@/core/snapshot";
import { formatDateLong } from "@/core/time";
import { mainPatient, requireSession } from "@/db/queries";

export default async function MySnapshotPage() {
  const session = await requireSession();
  const main = await mainPatient(session.id);
  if (!main) redirect("/patient");
  const p = main.patient;
  const s = buildSnapshot({ ...p, trials: main.trials }, main.nights, session.today);
  const sharedOn = p.sharedAt ? formatDateLong(p.sharedAt.toISOString().slice(0, 10)) : null;

  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-4 px-4 py-6 print:max-w-none print:gap-2 print:p-0 print:text-[11px]">
      <div className="flex flex-wrap items-center justify-between gap-2 print:hidden">
        <Button asChild variant="ghost" size="sm">
          <Link href="/patient">
            <ArrowLeft /> Home
          </Link>
        </Button>
        <PrintButton />
      </div>
      <section className="mx-auto w-full max-w-3xl rounded-3xl bg-card p-5 text-card-foreground ring-1 ring-border/60 print:hidden">
        <p className="font-semibold">This is exactly what {p.providerName} sees.</p>
        <ShareControls provider={p.providerName} sharedOn={sharedOn} />
      </section>
      <SleepSnapshot s={s} />
    </main>
  );
}
