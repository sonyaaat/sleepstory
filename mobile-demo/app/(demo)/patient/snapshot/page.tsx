import { Suspense } from "react";
import { RealPage } from "@demo/lib/real-page";

/** The patient's view of the Sleep Snapshot: src/app/(demo)/patient/snapshot/page.tsx. */
export default function Page() {
  return (
    <Suspense>
      <RealPage page="mySnapshot" />
    </Suspense>
  );
}
