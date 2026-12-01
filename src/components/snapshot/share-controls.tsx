"use client";

// Approve & share, or stop sharing (VIS-04, PRIV-04): nothing reaches the provider until the patient approves,
// and they can stop at any time (privacy page: "Withdraw consent: stop sharing ... at any time").

import { useTransition } from "react";
import { Lock, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { setSharing } from "@/app/actions";

export function ShareControls({ provider, sharedOn }: { provider: string; sharedOn: string | null }) {
  const [pending, start] = useTransition();
  return (
    <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
      <p className="flex items-center gap-2 text-sm">
        {sharedOn ? <Send className="size-4 shrink-0 text-primary" /> : <Lock className="size-4 shrink-0 text-muted-foreground" />}
        {sharedOn ? `Shared on ${sharedOn}.` : "Not shared yet."}
      </p>
      {sharedOn ? (
        <Button variant="outline" size="sm" disabled={pending} onClick={() => start(() => setSharing(false))}>
          Stop sharing
        </Button>
      ) : (
        <Button variant="brand" className="h-10 rounded-full px-5" disabled={pending} onClick={() => start(() => setSharing(true))}>
          <Send /> Approve &amp; share with {provider.split(",")[0]}
        </Button>
      )}
    </div>
  );
}
