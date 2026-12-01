"use client";

import { useEffect, useState } from "react";
import { ALargeSmall } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TEXT_SIZE_KEY } from "@/lib/text-size";
import { cn } from "@/lib/utils";

/** Switches the patient screens between standard and larger text, and remembers it on this device. */
export function TextSizeToggle({ className }: { className?: string }) {
  const [large, setLarge] = useState(false);
  useEffect(() => {
    setLarge(document.documentElement.dataset.textSize === "large");
  }, []);

  function toggle() {
    const next = !large;
    setLarge(next);
    if (next) document.documentElement.dataset.textSize = "large";
    else delete document.documentElement.dataset.textSize;
    try {
      localStorage.setItem(TEXT_SIZE_KEY, next ? "large" : "standard");
    } catch {
      // Storage blocked (some private windows): the setting lasts until the page is reloaded.
    }
  }

  return (
    <Button variant="link" className={cn("text-muted-foreground", className)} aria-pressed={large} onClick={toggle}>
      <ALargeSmall /> {large ? "Standard text" : "Larger text"}
    </Button>
  );
}
