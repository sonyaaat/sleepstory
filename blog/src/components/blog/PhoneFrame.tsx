import { useEffect, useRef, useState, type ReactNode } from "react";
import { ChevronsDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { SCREENS } from "@/content/screens";
import { Zoomable } from "@/components/blog/primitives";

// iPhone 15 Pro Max: 430 x 932 pt screen. Every app screenshot in the post sits in this one frame,
// so all phones have the same shape whatever size the original capture was.
const SCREEN_RATIO = "430 / 932";
const APP_NIGHT = "#2b1c6f"; // SleepSnap's dark background (globals.css .dark --background)

function StatusBar({ dark }: { dark: boolean }) {
  const ink = dark ? "#ffffff" : "#111111";
  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex h-[6.2%] items-center justify-between px-[8%] font-semibold" style={{ color: ink, fontSize: "3.6cqw" }}>
      <span className="pt-[1.5%]">9:41</span>
      {/* Dynamic Island */}
      <span className="absolute top-[18%] left-1/2 h-[62%] w-[29%] -translate-x-1/2 rounded-full bg-black" />
      <span className="flex items-center gap-[1.2cqw] pt-[1.5%]" aria-hidden="true">
        <svg viewBox="0 0 18 12" style={{ width: "4.4cqw" }} fill={ink}>
          <rect x="0" y="8" width="3" height="4" rx="1" />
          <rect x="5" y="5.5" width="3" height="6.5" rx="1" />
          <rect x="10" y="3" width="3" height="9" rx="1" />
          <rect x="15" y="0" width="3" height="12" rx="1" />
        </svg>
        <svg viewBox="0 0 16 12" style={{ width: "4cqw" }} fill={ink}>
          <path d="M8 2.2c2.4 0 4.6.9 6.2 2.5l1.3-1.3A10.6 10.6 0 0 0 8 .4C5.1.4 2.4 1.5.5 3.4l1.3 1.3A8.8 8.8 0 0 1 8 2.2Zm0 3.6c1.4 0 2.7.5 3.6 1.4l1.3-1.3A7 7 0 0 0 8 4c-1.9 0-3.6.7-4.9 1.9l1.3 1.3c.9-.9 2.2-1.4 3.6-1.4Zm0 3.6c-.5 0-1 .2-1.3.5L8 11.2l1.3-1.3c-.3-.3-.8-.5-1.3-.5Z" />
        </svg>
        <svg viewBox="0 0 27 12" style={{ width: "6.4cqw" }}>
          <rect x="0.5" y="0.5" width="22" height="11" rx="3.2" fill="none" stroke={ink} strokeOpacity="0.45" />
          <rect x="2" y="2" width="17" height="8" rx="2" fill={ink} />
          <rect x="24" y="4" width="2" height="4" rx="1" fill={ink} fillOpacity="0.45" />
        </svg>
      </span>
    </div>
  );
}

/** The iPhone 15 Pro Max body: titanium edge, black bezel, rounded screen, status bar and home indicator. */
export function PhoneFrame({ children, top = APP_NIGHT, dark = true, className }: { children: ReactNode; top?: string; dark?: boolean; className?: string }) {
  return (
    <div className={cn("@container w-full", className)}>
      <div className="relative w-full rounded-[16cqw] bg-gradient-to-b from-[#5b5b63] via-[#3a3a40] to-[#5b5b63] p-[1.1cqw] shadow-xl shadow-night/25">
        <div className="rounded-[15cqw] bg-black p-[3.2cqw]">
          <div className="relative w-full overflow-hidden rounded-[12cqw]" style={{ aspectRatio: SCREEN_RATIO, background: top }}>
            <StatusBar dark={dark} />
            {children}
            <span className="pointer-events-none absolute bottom-[0.9%] left-1/2 z-20 h-[0.55%] w-[34%] -translate-x-1/2 rounded-full" style={{ background: dark ? "rgba(255,255,255,.75)" : "rgba(0,0,0,.7)" }} />
          </div>
        </div>
      </div>
    </div>
  );
}

/** An app screenshot inside the phone. Short captures continue into the app background; tall ones scroll inside the screen. */
export function Phone({ src, alt, className, label }: { src: string; alt: string; className?: string; label?: ReactNode }) {
  const name = src.split("/").pop()!.replace(".webp", "");
  const meta = SCREENS[name];
  const dark = meta ? meta.darkTop : true;
  const fill = meta ? (meta.darkTop ? APP_NIGHT : meta.bottom) : APP_NIGHT;
  // Content area below the status bar: 93.8% of the 430x932 screen.
  const areaRatio = (932 * 0.938) / 430;
  const ratio = meta ? meta.h / meta.w : areaRatio;
  // Up to 10% taller than the screen: shrink to fit (wireframes drawn at phone size). Taller: scroll inside the phone.
  const fitHeight = ratio > areaRatio && ratio <= areaRatio * 1.1;
  const tall = ratio > areaRatio * 1.1;
  const scroller = useRef<HTMLDivElement>(null);
  const [atEnd, setAtEnd] = useState(false);
  useEffect(() => {
    const el = scroller.current;
    if (!el || !tall) return;
    const onScroll = () => setAtEnd(el.scrollTop + el.clientHeight >= el.scrollHeight - 4);
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, [tall]);
  return (
    <div className={cn("flex flex-col items-center gap-2", className)}>
      <PhoneFrame top={meta?.top} dark={dark}>
        <div ref={scroller} className="absolute inset-x-0 top-[6.2%] bottom-0 overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" style={{ background: fill }}>
          <div className={cn("relative", fitHeight && "mx-auto h-full")} style={fitHeight ? { width: `${(areaRatio / ratio) * 100}%` } : undefined}>
            <Zoomable src={src} alt={alt} className="block w-full" />
            {!tall && !fitHeight && <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[12%]" style={{ background: `linear-gradient(to bottom, transparent, ${fill})` }} />}
          </div>
        </div>
        {tall && (
          <span
            className={cn(
              "no-print pointer-events-none absolute bottom-[3%] left-1/2 z-20 flex -translate-x-1/2 items-center gap-1 rounded-full bg-black/60 px-[3cqw] py-[1.2cqw] font-semibold whitespace-nowrap text-white backdrop-blur transition-opacity",
              atEnd && "opacity-0",
            )}
            style={{ fontSize: "3.2cqw" }}
          >
            <ChevronsDown style={{ width: "3.6cqw", height: "3.6cqw" }} /> scroll
          </span>
        )}
      </PhoneFrame>
      {label && <p className="text-center text-xs font-semibold text-muted-foreground">{label}</p>}
    </div>
  );
}
