import { Suspense } from "react";
import { RealPage } from "@demo/lib/real-page";

/** Habit cards: src/app/(demo)/patient/habits/page.tsx. */
export default function Page() {
  return (
    <Suspense>
      <RealPage page="habits" />
    </Suspense>
  );
}
