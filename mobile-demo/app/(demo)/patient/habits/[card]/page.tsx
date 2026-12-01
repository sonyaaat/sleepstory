import { Suspense } from "react";
import { RealPage } from "@demo/lib/real-page";
import { CARD_IDS } from "@/core/habit-cards";

// One page per habit card, built ahead of time (a static site can't make pages on request).
export const dynamicParams = false;

export function generateStaticParams() {
  return CARD_IDS.map((card) => ({ card }));
}

/** One habit card: src/app/(demo)/patient/habits/[card]/page.tsx. */
export default async function Page({ params }: { params: Promise<{ card: string }> }) {
  const { card } = await params;
  return (
    <Suspense>
      <RealPage page="habitCard" id={card} />
    </Suspense>
  );
}
