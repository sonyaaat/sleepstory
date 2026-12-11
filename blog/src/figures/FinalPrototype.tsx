import { useState } from "react";
import { ExternalLink, Github, Play, Power } from "lucide-react";
import { Button } from "@/components/ui/button";
import { img } from "@/components/blog/primitives";
import { PhoneFrame } from "@/components/blog/PhoneFrame";
import { SCREENS } from "@/content/screens";
import { LINKS } from "@/config";

/** The live prototype inside a phone frame. It loads only on request, so the post stays light. */
export function FinalPrototype() {
  const [live, setLive] = useState(false);
  return (
    <div className="grid items-center gap-8 rounded-3xl bg-night p-6 text-white sm:p-10 md:grid-cols-[22rem_1fr]">
      <div className="mx-auto w-full max-w-[min(22rem,calc((100vh-7.5rem)*0.48))]">
        <PhoneFrame top={SCREENS["final-start"].top}>
          <div className="absolute inset-x-0 top-[6.2%] bottom-0" style={{ background: SCREENS["final-start"].bottom }}>
            {live ? (
              <iframe src={LINKS.prototype} title="SleepSnap live prototype" className="h-full w-full" />
            ) : (
              <>
                <img src={img("final-start")} alt="SleepSnap start screen: Start as Maya or Start as myself" className="block w-full" />
                <div className="absolute inset-0 flex items-end justify-center bg-gradient-to-t from-black/70 via-transparent to-transparent p-6 pb-10">
                  <Button onClick={() => setLive(true)} className="h-11 rounded-full bg-brand px-5 text-base text-brand-foreground hover:bg-brand/85">
                    <Power /> Load the live app here
                  </Button>
                </div>
              </>
            )}
          </div>
        </PhoneFrame>
      </div>
      <div>
        <p className="text-xs font-bold tracking-wider text-white/60 uppercase">Try it yourself</p>
        <p className="mt-2 font-display text-3xl">Tap “Start as Maya”</p>
        <p className="mt-3 text-white/80">Maya is a made-up 21-year-old student with eight weeks of diary data, so every screen has something to show. Three things to try:</p>
        <ol className="mt-4 space-y-3">
          {[
            ["Log last night", "Tap Type it, paste the story from Figure 8, and check what the AI heard."],
            ["Try a habit card", "Stop Block Blue Light, start Mindful Planning, and see how sleep compared for cards tried before."],
            ["Share with the provider", "Open Your Sleep Snapshot, then switch to Provider in the top bar."],
          ].map(([t, d], i) => (
            <li key={t} className="flex gap-3">
              <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-brand font-bold text-brand-foreground">{i + 1}</span>
              <span>
                <b>{t}.</b> <span className="text-white/75">{d}</span>
              </span>
            </li>
          ))}
        </ol>
        <div className="mt-6 flex flex-wrap gap-2">
          <Button asChild variant="outline" className="rounded-full border-white/30 bg-transparent text-white hover:bg-white/10 hover:text-white">
            <a href={LINKS.prototype} target="_blank" rel="noreferrer">
              <ExternalLink /> Open full screen
            </a>
          </Button>
          <Button asChild variant="outline" className="rounded-full border-white/30 bg-transparent text-white hover:bg-white/10 hover:text-white">
            <a href={LINKS.video} target="_blank" rel="noreferrer">
              <Play /> Demo video
            </a>
          </Button>
          <Button asChild variant="outline" className="rounded-full border-white/30 bg-transparent text-white hover:bg-white/10 hover:text-white">
            <a href={LINKS.code} target="_blank" rel="noreferrer">
              <Github /> Code
            </a>
          </Button>
        </div>
        <p className="mt-4 text-xs text-white/50">The live link runs entirely in the browser with a built-in reader in place of the language model, so anyone can try it without an account. Voice input works in Google Chrome.</p>
      </div>
    </div>
  );
}
