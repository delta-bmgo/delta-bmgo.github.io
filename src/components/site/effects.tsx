"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { site } from "@/config/site";

/* ── grain over everything — dust on the desk lamp ──────────── */
export function GrainOverlay() {
  return <div aria-hidden className="grain" />;
}

/* ── grime at the edges of the world ────────────────────────── */
export function GrimeOverlay() {
  return <div aria-hidden className="grime" />;
}

/* ── the desk remembers: a cup was set down here once ──────── */
export function DeskRing() {
  return <div aria-hidden className="cup-ring" />;
}

/* ── desk litter — torn scraps left in the charcoal margins,
   under the paper but over the desk. they never scroll: the
   litter is part of the furniture, like the cup ring ───────── */
export function DeskScraps() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-0 hidden lg:block">
      {/* tucked under the masthead strip's corner — never under the
          stamp: the stamp is transparent ink, a bright scrap behind
          it would bleed through the rings */}
      <div className="paper-tex torn-all sheet-shadow absolute right-[2%] top-[13%] h-14 w-20 rotate-[7deg] opacity-75" />
      {/* one scrap carries a red tick — something was crossed off */}
      <div className="paper-tex torn-all sheet-shadow absolute bottom-[16%] left-[4.5%] h-12 w-16 rotate-[9deg] opacity-65">
        <span className="absolute inset-0 grid -rotate-6 place-items-center font-mono text-base text-red/50">
          ×
        </span>
      </div>
      {/* by the cup ring — litter collects where the cup once sat */}
      <div className="paper-tex torn-all sheet-shadow absolute bottom-[5%] left-[14%] h-16 w-24 rotate-[5deg] opacity-70" />
    </div>
  );
}

/* ── the splatter at the corner (CornerDrop) ─────────────────
   one splash of red ink, thrown at the desk's top-left corner
   before the first page was ever written — a real splatter
   asset (PNG with alpha, see site.splatter), not a drawn shape:
   blobs, radiating spray and trailing beads, all in the
   bottle's own crimson. it bleeds off the corner the way a
   splash that HIT the edge would, sized in globals.css
   (.corner-drop). ABSOLUTE, not fixed: it belongs to the desk's
   surface and scrolls with the pages — the desk itself is the
   still thing; this is not. z-0 keeps it under every strip and
   card; the pointer never knows it's there.
   two layers: the ink itself, then the press bite — the same
   overlay tooth every paper skin carries, masked to the
   splash's own alpha so the droplets read as printed through
   the site's texture, not pasted above it
   (.corner-drop__tex in globals.css) ─────────────────────── */
export function CornerDrop() {
  return (
    <div
      aria-hidden
      className="corner-drop pointer-events-none absolute left-0 top-0 z-0 select-none"
    >
      <img
        src={site.splatter}
        alt=""
        width={1127}
        height={1121}
        draggable={false}
        className="h-auto w-full"
      />
      {/* the press bite — tooth + lamp light, masked to the
          droplets' own silhouette */}
      <div className="corner-drop__tex" />
    </div>
  );
}
/* ── foxing — age spots, mirrored per variant so no two sheets
   age alike. first child inside a paper surface, so the type
   prints over the spots like real paper ───────────────────── */
export function Foxing({
  variant = "a",
  className,
}: {
  variant?: "a" | "b" | "c";
  className?: string;
}) {
  return (
    <div
      aria-hidden
      className={cn("foxing", variant !== "a" && `foxing--${variant}`, className)}
    />
  );
}

/* ── a corner once folded — the crease stays. tl by default;
   pass the corner: tr · bl · br (mirrored, see .crease--*) ── */
export function Crease({
  corner = "tl",
  className,
}: {
  corner?: "tl" | "tr" | "bl" | "br";
  className?: string;
}) {
  return (
    <div
      aria-hidden
      className={cn("crease", corner !== "tl" && `crease--${corner}`, className)}
    />
  );
}

/* ── the sheet under the sheet — a second page in the stack,
   placed first in the DOM so everything after paints over it.
   inset/rotate utilities at the call site decide how much of it
   peeks past the torn edges ────────────────────────────── */
export function SheetBehind({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn("sheet-under paper-tex torn-y sheet-shadow absolute", className)}
    />
  );
}

/* ── a staple — two of these pin a packet of pages together ── */
export function Staple({ className }: { className?: string }) {
  return <span aria-hidden className={cn("staple", className)} />;
}

/* ── a paper clip — one wire, three passes: the shadow it
   throws on the sheet, the wire itself, and the glint of the
   lamp along its back. straddles a card's top edge ────────── */
const CLIP_WIRE =
  "M22 8 C 33 8, 39 14.5, 39 23 L 39 66 C 39 77, 32 84, 22 84 C 12 84, 5 77, 5 66 L 5 18 C 5 9.5, 11 4, 18.5 4 C 25 4, 30 8.5, 30 15 L 30 60 C 30 65.5, 26.5 69, 22 69 C 18 69, 14.5 65.5, 14.5 61 L 14.5 24";

export function PaperClip({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 44 92" fill="none" className={className} aria-hidden>
      <path
        d={CLIP_WIRE}
        stroke="#0d0a08"
        strokeWidth="4.2"
        strokeLinecap="round"
        opacity="0.5"
        transform="translate(1.8 2.4)"
      />
      <path d={CLIP_WIRE} stroke="#a89b82" strokeWidth="3.4" strokeLinecap="round" />
      <path
        d={CLIP_WIRE}
        stroke="#f0e7d4"
        strokeWidth="1.1"
        strokeLinecap="round"
        opacity="0.55"
        transform="translate(-0.8 -1)"
      />
    </svg>
  );
}

/* ── a wax seal — pressed over a fold, crooked, with the
   embossed asterisk the whole house signs with ───────────── */
export function WaxSeal({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cn("wax-seal", className)}>
      <svg viewBox="0 0 40 40" className="absolute inset-0 m-auto h-10 w-10">
        <g stroke="#4a050a" strokeWidth="2.4" strokeLinecap="round">
          <path d="M20 7.5 V32.5" />
          <path d="M9.2 13.8 L30.8 26.2" />
          <path d="M30.8 13.8 L9.2 26.2" />
        </g>
        <g
          stroke="rgba(255,130,120,0.4)"
          strokeWidth="1.1"
          strokeLinecap="round"
          transform="translate(0.7 0.5)"
        >
          <path d="M20 7.5 V32.5" />
          <path d="M9.2 13.8 L30.8 26.2" />
          <path d="M30.8 13.8 L9.2 26.2" />
        </g>
      </svg>
    </div>
  );
}

/* ── an ink blot — the pen shook, or was set down too hard.
   a blob and its flung satellites; multiply it onto the sheet ── */
export function InkBlot({
  className,
  color = "var(--ink)",
}: {
  className?: string;
  color?: string;
}) {
  return (
    <svg
      viewBox="0 0 60 48"
      className={cn("blot", className)}
      aria-hidden
      fill={color}
    >
      <ellipse cx="26" cy="24" rx="13" ry="10" opacity="0.9" />
      <ellipse cx="37" cy="20" rx="7" ry="6" opacity="0.75" />
      <circle cx="16" cy="17" r="3.4" opacity="0.6" />
      <circle cx="42" cy="31" r="2.6" opacity="0.55" />
      <circle cx="21" cy="34" r="2" opacity="0.5" />
      <circle cx="46" cy="13" r="1.7" opacity="0.45" />
      <circle cx="9" cy="28" r="1.4" opacity="0.4" />
    </svg>
  );
}

/* ── a sticky note — cut edges (not torn), one washi strip
   holding it down, and a curl lifting off the desk at its foot ── */
export function StickyNote({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("relative w-60 max-w-full", className)}>
      {/* nastaliq descends deep — pb-9 keeps the last cascade clear
          of the curl at the foot */}
      <div className="aged paper-skin paper-skin--fine paper-tex relative px-5 pb-9 pt-4 [box-shadow:0_2px_6px_rgba(0,0,0,0.35),0_10px_24px_rgba(0,0,0,0.22)]">
        <p className="font-hand text-xl leading-[1.9] text-pencil md:text-2xl">
          {children}
        </p>
        {/* the foot of the note lifts a hair off the desk */}
        <div
          aria-hidden
          className="absolute inset-x-0 bottom-0 h-5 bg-gradient-to-t from-[rgba(64,52,38,0.14)] to-transparent"
        />
      </div>
      <TapeStrip className="tape--washi absolute -top-3 right-[16%] rotate-2" />
    </div>
  );
}

/* ── a strip of tape, holding something down ────────────────── */
export function TapeStrip({ className }: { className?: string }) {
  return <span aria-hidden className={cn("tape", className)} />;
}

/* ── hand-drawn arrow — in RTL, "forward" points left.
   every stroke is laid twice: a pen never lands the same way
   twice, and the ghost of the first pass is what makes it ink ── */
export function ArrowRight({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 44"
      fill="none"
      className={cn("-scale-x-100", className)}
      aria-hidden
    >
      <g opacity="0.35" transform="translate(1.4 1.2)">
        <path
          d="M5 22 C 18 15, 34 17, 55 23"
          stroke="var(--red)"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <path
          d="M41 9 C 45 15, 50 19, 57 23 C 50 27, 44 32, 40 38"
          stroke="var(--red)"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
      <path
        d="M5 22 C 18 15, 34 17, 55 23"
        stroke="var(--red)"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <path
        d="M41 9 C 45 15, 50 19, 57 23 C 50 27, 44 32, 40 38"
        stroke="var(--red)"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/* ── big hand-drawn arrow, curving toward the point (RTL) ───── */
export function RedArrow({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 90 70"
      fill="none"
      className={cn("-scale-x-100", className)}
      aria-hidden
    >
      <g opacity="0.35" transform="translate(1.8 1.6)">
        <path
          d="M6 6 C 20 34, 42 48, 72 52"
          stroke="var(--red)"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <path
          d="M55 44 C 61 47, 67 49, 74 52 C 70 58, 66 64, 63 69"
          stroke="var(--red)"
          strokeWidth="6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
      <path
        d="M6 6 C 20 34, 42 48, 72 52"
        stroke="var(--red)"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <path
        d="M55 44 C 61 47, 67 49, 74 52 C 70 58, 66 64, 63 69"
        stroke="var(--red)"
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/* ── red pen squiggle, for underlining words — two passes of
   the nib, the second a hair off the first ─────────────────── */
export function Squiggle({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 220 14"
      fill="none"
      className={className}
      aria-hidden
      preserveAspectRatio="none"
    >
      <path
        d="M3 9 Q 14 3, 25 8 T 47 8 T 69 8 T 91 8 T 113 8 T 135 8 T 157 8 T 179 8 T 201 8 T 217 7"
        stroke="var(--red)"
        strokeWidth="4"
        strokeLinecap="round"
        opacity="0.45"
        transform="translate(1.2 1.8)"
      />
      <path
        d="M3 9 Q 14 3, 25 8 T 47 8 T 69 8 T 91 8 T 113 8 T 135 8 T 157 8 T 179 8 T 201 8 T 217 7"
        stroke="var(--red)"
        strokeWidth="4"
        strokeLinecap="round"
      />
    </svg>
  );
}

/* ── rectangular rubber stamp, pressed in red ───────────────── */
export function StampBadge({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      className={cn(
        "stamp-badge inline-block font-mono text-sm",
        className
      )}
    >
      {children}
    </span>
  );
}

/* ── round rubber stamp, slightly crooked ─────────────────────
   real Persian official stamps set the text STRAIGHT inside the
   rings — and Chromium refuses to shape RTL text on a textPath,
   so straight it is */
export function InkStamp({
  className,
  topText = "نسخه آرشیوی",
  bottomText = "امانت داده نمی‌شود",
  size = 170,
}: {
  className?: string;
  topText?: string;
  bottomText?: string;
  size?: number;
}) {
  return (
    <div
      aria-hidden
      /* no paper-skin here — the stamp is a transparent div of red
         ink on charcoal; a skin would paint a 170px noise square.
         the tooth is pressed into the glyphs themselves instead */
      className={cn("relative select-none -rotate-[6deg]", className)}
      style={{ width: size, height: size }}
    >
      <svg viewBox="0 0 100 100" className="h-full w-full opacity-90">
        {/* the ghost of a first press — the hand landed, lifted,
            and came down again a hair to the side */}
        <g transform="translate(2.4 -1.6)" opacity="0.22">
          <circle cx="50" cy="50" r="47" fill="none" stroke="var(--red)" strokeWidth="1.6" />
          <circle
            cx="50"
            cy="50"
            r="27"
            fill="none"
            stroke="var(--red)"
            strokeWidth="1.2"
            strokeDasharray="3 2.4"
          />
        </g>
        {/* the real press — a second fainter lap over the outer ring
            where the stamp rocked on one edge: ink never sits even */}
        <circle cx="50" cy="50" r="47" fill="none" stroke="var(--red)" strokeWidth="1.6" />
        <circle
          cx="50"
          cy="50"
          r="47"
          fill="none"
          stroke="var(--red)"
          strokeWidth="1.1"
          opacity="0.45"
          strokeDasharray="30 14 8 18"
          transform="rotate(-24 50 50)"
        />
        <circle
          cx="50"
          cy="50"
          r="27"
          fill="none"
          stroke="var(--red)"
          strokeWidth="1.2"
          strokeDasharray="3 2.4"
        />
      </svg>
      <span
        className="paper-type paper-type--red absolute inset-x-0 top-[15%] text-center font-mono font-bold"
        style={{ fontSize: size * 0.095 }}
      >
        {topText}
      </span>
      <span
        className="paper-type paper-type--red absolute inset-0 grid place-items-center font-display leading-none"
        style={{ fontSize: size * 0.3 }}
      >
        *
      </span>
      <span
        className="paper-type paper-type--red absolute inset-x-0 bottom-[16%] text-center font-mono"
        style={{ fontSize: size * 0.095 }}
      >
        {bottomText}
      </span>
    </div>
  );
}

/* ── the ticker — a paper strip, scrolling in Persian ───────── */
/* each half must be wider than any viewport, or the loop gap
   shows — repeat the set to be safe on wide screens */
const MARQUEE_REPS = 4;

export function Marquee({
  items,
  className,
  duration = 26,
}: {
  items: string[];
  className?: string;
  duration?: number;
}) {
  /* the strip holds its breath offscreen — the track is a
     composited layer animating forever at the compositor's frame
     cadence, and on a phone GPU that never stops taxing the very
     frames a fling scroll needs. the observer (the same courtesy
     the credits crawl gets) parks the track the moment the strip
     leaves the screen and releases it a breath before it returns;
     while visible the crawl never notices */
  const stripRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = stripRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      ([entry]) => el.toggleAttribute("data-offscreen", !entry.isIntersecting),
      { rootMargin: "25% 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const loop = Array.from({ length: MARQUEE_REPS }, () => items).flat();
  /* the reps a phone keeps in each half — the track is one
     composited texture, ۵۷۷۹px wide at four reps: ~۱۵MB of tile
     memory at DPR ۳ for a strip of text. two reps a half covers
     every coarse-pointer viewport (iPad Pro landscape incl.) at
     a quarter of the raster; the duration follows the rep count
     in css (see .marquee-track) so the crawl keeps its pace */
  const keepFrom = 2 * items.length;
  return (
    <div
      ref={stripRef}
      aria-hidden
      className={cn(
        "paper-skin paper-tex torn-y relative overflow-hidden",
        "[mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]",
        className
      )}
    >
      <div
        className="marquee-track flex w-max items-center whitespace-nowrap"
        style={{ "--marquee-base": `${duration}s` } as CSSProperties}
      >
        {[0, 1].map((dup) => (
          <div key={dup} className="flex items-center" aria-hidden={dup === 1}>
            {loop.map((item, i) => (
              <span
                key={`${dup}-${i}-${item}`}
                className={cn(
                  "flex items-center px-5 py-3.5 font-mono text-base text-ink",
                  i >= keepFrom && "marquee-item--aux"
                )}
              >
                {item}
                <span className="ms-5 text-red" aria-hidden>
                  ×
                </span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── filing holes — these strips live in a binder. two punches
   down the binding edge, the desk showing through each ─────── */
export function PunchHoles() {
  return (
    <>
      <span aria-hidden className="punch-hole" style={{ top: "26%" }} />
      <span aria-hidden className="punch-hole" style={{ top: "64%" }} />
    </>
  );
}

/* ── ink swipe — the only page transition allowed (RTL: right).
   the sheet is a CSS keyframe pair — see .ink-wipe--closing /
   .ink-wipe--opening in globals.css — so the swipe costs no
   animation runtime at all */
export type WipeState = "idle" | "closing" | "opening";

export function InkSwipe({ state, label }: { state: WipeState; label: string }) {
  /* the travelling title: where the sheet is taking you, in the
     display hand, big enough to read across the room. the "←"
     stays in the manuscript face — the display face doesn't carry
     the glyph — at a fraction of the size: a signpost beside the
     word, not part of it. DOM order keeps the bidi exactly as the
     plain string rendered */
  const arrow = label.startsWith("← ") ? "←" : "";
  const text = arrow ? label.slice(2) : label;
  return (
    <div
      aria-hidden
      className={cn(
        "pointer-events-none fixed inset-0 z-[80] overflow-hidden",
        state !== "idle" && `ink-wipe--${state}`
      )}
    >
      <div
        className="ink-wipe-sheet char-tex paper-skin absolute inset-y-0 -left-[4%] w-[108%]"
        style={
          {
            clipPath:
              "polygon(0% 0%, 100% 0%, 100% 4%, 99% 10%, 100% 17%, 99% 24%, 100% 31%, 99% 38%, 100% 45%, 99% 52%, 100% 59%, 99% 66%, 100% 73%, 99% 80%, 100% 87%, 99% 93%, 100% 100%, 0% 100%, 1% 94%, 0% 87%, 1% 80%, 0% 73%, 1% 66%, 0% 59%, 1% 52%, 0% 45%, 1% 38%, 0% 31%, 1% 24%, 0% 17%, 1% 10%, 0% 4%)",
          } as CSSProperties
        }
      >
        <div aria-hidden className="ink-streaks absolute inset-0" />
        <div className="absolute inset-0 grid place-items-center">
          <span className="ink-wipe-label -rotate-2 px-6 text-center font-display text-[clamp(2rem,9vw,6.5rem)] leading-[1.35] text-red">
            {arrow && (
              <span className="relative -top-[0.1em] me-[0.35em] inline-block font-mono text-[0.42em] leading-none">
                {arrow}
              </span>
            )}
            {text}
          </span>
        </div>
        <div aria-hidden className="absolute inset-y-0 left-0 w-[7px] bg-red/70" />
        <div aria-hidden className="absolute inset-y-0 right-0 w-[7px] bg-red/70" />
      </div>
    </div>
  );
}
