"use client";

import { memo, useEffect, useRef, useState, type CSSProperties } from "react";
import { cn } from "@/lib/utils";
import { faNum, site } from "@/config/site";
import { Squiggle, TapeStrip, Foxing, Crease, PaperClip, PunchHoles, InkBlot } from "./effects";

type Align = "tr" | "c" | "bl" | "br";

interface Scene {
  id: string;
  slate: string;
  word?: string;
  align?: Align;
}

/* one page of the reel — a scene plus how long it holds */
type ReelFrame = Scene & { dur: number };

/* RTL corners — start is the right edge now */
const ALIGN: Record<Align, string> = {
  tr: "items-start justify-start text-start",
  c: "items-center justify-center text-center",
  bl: "items-end justify-end text-end",
  br: "items-end justify-start text-start",
};

/* css-animation timing — set as custom props so the same four
   utilities carry every scene's delays. every delay here is an
   ABSOLUTE offset from first paint: the projector is pure CSS on
   the same clock as the scene keyframes, so the film runs whether
   or not the scripts ever arrive */
const anim = (delay: string, dur?: string) =>
  ({ "--anim-delay": delay, ...(dur && { "--anim-dur": dur }) }) as CSSProperties;

/* every page sits in the book a little crooked */
const TILT = [-1.2, 0.9, -0.7, 1.1, -0.9, 0.6, -1.1];

/* where the pages were once folded back — entry, middle, finale.
   each on its own corner (see .crease--*) */
const CREASE: Record<number, "bl" | "tr" | "br"> = {
  0: "bl",
  3: "tr",
  6: "br",
};

const roleScenes: Scene[] = site.roles.map((word, i) => ({
  id: `role-${i}`,
  slate: `ورودی ${faNum(String(i + 3).padStart(2, "0"))} — شغل ${faNum(
    String(i + 1).padStart(2, "0")
  )} از ۰۴`,
  word,
  align: (["tr", "c", "bl", "br"] as Align[])[i % 4],
}));

/* the reel — seven pages and how long each one holds the screen
   (ms). ۲۰۰۰ · ۲۶۰۰ · ۴×۱۵۰۰ · ۱۱۰۰ — a slow read for every
   line that carries one; and one tap anywhere still walks
   straight past it. the finale is a pointer, not a page, and
   the shortest beat of the film: its line settles by ~۵۲۰ms
   while the ink sheet is already rolling in from the edge at
   ~۶۶۰ — the reader finishes the words, gets a full breath of
   the settled line, and the catalogue opens the moment the film
   runs out */
const REEL: ReelFrame[] = [
  { id: "hello", slate: "ورودی ۰۱ — سلام به وقتِ محلی", dur: 2000 },
  { id: "name", slate: "ورودی ۰۲ — شناسنامه", dur: 2600 },
  ...roleScenes.map((s) => ({ ...s, dur: 1500 })),
  { id: "point", slate: "ورودی ۰۷ — نکته اصلی", dur: 1100 },
];

/* frame numbers — each page's window on the shared clock */
const STARTS: number[] = REEL.reduce<number[]>((acc, s, i) => {
  acc.push(i === 0 ? 0 : acc[i - 1] + REEL[i - 1].dur);
  return acc;
}, []);
/* the retirement — the outgoing page's clock starts exactly at
   the cut: the newcomer lands on the screen and the old sheet
   leaves it in the same discrete step (see scene-out in
   globals.css — visibility:hidden at cut+۰ms, zero painting,
   zero blending, nothing of the old page ever visible under the
   new one). the last page has no retirement: it holds its frame
   until react swaps the reel */
const OUT_AT = (i: number) =>
  i < REEL.length - 1 ? `${STARTS[i + 1]}ms` : undefined;
const AT = (i: number) => `${STARTS[i]}ms`;
/* first frame to last */
const RUNTIME_MS = STARTS[STARTS.length - 1] + REEL[REEL.length - 1].dur;
/* the handoff fires this much EARLY — exactly one ink-sheet cover
   (WIPE_COVER_MS in experience.tsx; keep the two in lockstep):
   the sheet needs ۴۴۰ms to cross the screen, and starting it only
   after the last page's hold would park a finished page on a
   still screen, waiting for the theatre to change. fired early
   instead, the sheet rolls in while the reader is still on the
   last words, and the catalogue opens the instant the film runs
   out — no dead beat between reel and menu */
const HANDOFF_LEAD_MS = 440;

/* the re-verify margin — the handoff's anchor is re-read this
   long before the curtain call, in case the reel was re-minted
   mid-film (see the handoff effect) */
const FILM_REVERIFY_LEAD_MS = 900;

/* the pre-roll — the ground crew flips the reel's flag this much
   BEFORE the cut. a flip is a react render plus a will-change
   recalc (layers handed out and taken back), and paying that on
   the cut's own frame — the same frame the compositor starts two
   full-screen sheets moving — is exactly the small freeze a
   reader reads as lag. paid ۱۰۰ms early instead, while the
   outgoing page is still holding dead still, the cut lands on an
   already-settled tree. the flag only ever swaps compositing
   hints — no visible beat — so early is invisible, and the
   pages' own keyframes carry every visible frame of the cut */
const FLAG_LEAD_MS = 100;

/* the film's zero hour, read off the film itself. the CSS clock
   starts the moment the styles land — and nothing else maps onto
   that moment reliably: a background-only first paint can LEAD
   it by half a second (an empty dark frame counts as a paint),
   and hydration LAGS it by whatever the network felt like. the
   film's own animations carry the exact truth instead: every
   scene-in / scene-out / scene-warm on every page was minted at
   the same style-application instant, and the Animation's own
   startTime reports it — delay or no delay — so the ground crew
   and the closing handoff both anchor here, and the js clock can
   never drift from the film again.
   one wrinkle: a freshly minted animation only receives its
   startTime on its first frame, so this waits a rAF and retries
   until the number exists (and gives up — back on the old
   anchors — if the projector never starts: reduced motion kills
   every animation before it can be read, and an engine without
   CSSAnimation can't be asked at all) */
const FILM_ZERO_MAX_TRIES = 40;

function filmZero(onReady: (zero: number) => void): () => void {
  let cancelled = false;
  const fallback = () => {
    const [firstPaint] = performance.getEntriesByType("paint");
    onReady(firstPaint ? firstPaint.startTime : performance.now());
  };
  const read = (tries: number) => {
    if (cancelled) return;
    if (tries >= FILM_ZERO_MAX_TRIES) {
      fallback();
      return;
    }
    const pages = document.querySelectorAll(".intro-scene");
    for (let i = 0; i < pages.length; i++) {
      for (const a of pages[i].getAnimations()) {
        if (a instanceof CSSAnimation && typeof a.startTime === "number") {
          onReady(a.startTime);
          return;
        }
      }
    }
    requestAnimationFrame(() => read(tries + 1));
  };
  read(0);
  return () => {
    cancelled = true;
  };
}

/**
 * هفت ورودی، هر کدام یک صفحه، پاره و چسبیده داخل دفتر.
 * سلامِ به‌وقت → اسم → چهار شغل → تالار نمونه کار.
 * تمام فیلم روی ساعتِ CSS می‌چرخد — از همان اولین رنگ، بدون
 * انتظار برای هیچ اسکریپتی.
 */
export function Intro({ onComplete }: { onComplete: () => void }) {
  const doneRef = useRef(onComplete);
  /* the page currently holding the screen — hands the standing
     compositor layer (see .intro-scene--live) to itself and the
     page rehearsing next. the retired page beneath needs none at
     all: it left in one discrete step at the cut. two layers
     live at a time, never seven: seven standing full-screen
     surfaces is more tile memory than a phone keeps, and the
     evictions that follow re-raster a page on the very frame it
     appears */
  const [live, setLive] = useState(0);

  useEffect(() => {
    doneRef.current = onComplete;
  }, [onComplete]);

  /* the closing handoff — the reel started rolling at first
     style, so however late react arrives the catalogue opens
     exactly when the film runs out (and immediately, if it
     arrives after the credits). the call goes out one
     sheet-cover early — see HANDOFF_LEAD_MS — so the wipe is
     already rolling as the reel ends. anchored to the film's
     own clock (filmZero), armed three ways with the target
     shared between them — first path to reach it wins, and
     fire() is its own latch:
       · a timer, the cheap path (but a timer can be clamped by
         a busy page or a throttling host, and a lost one never
         lands — the last page parked on a dead screen, the
         reader's stuck);
       · a frame watchdog — the same target re-read against the
         wall clock EVERY FRAME: frame-accurate, immune to
         clamping, and it follows the target wherever the
         re-verify moves it;
       · one late re-verify of the film's zero (a dev-mode style
         re-injection can re-mint the reel mid-film and move the
         film's zero out from under the armed target — the last
         read of the living clock re-arms on the truth).
     the arm converts film-time into from-now delays — arming
     happens at hydration, which lags the film's zero by
     whatever the network felt like, and a delay counted from
     zero would land that much late (the original stuck) */
  useEffect(() => {
    let handoff: ReturnType<typeof setTimeout> | undefined;
    let verify: ReturnType<typeof setTimeout> | undefined;
    let watch = 0;
    let fired = false;
    let target = 0;
    const fire = () => {
      if (fired) return;
      fired = true;
      doneRef.current();
    };
    const arm = (zero: number) => {
      target = zero + RUNTIME_MS - HANDOFF_LEAD_MS;
      if (handoff) clearTimeout(handoff);
      handoff = setTimeout(fire, Math.max(0, target - performance.now()));
    };
    const stop = filmZero((zero) => {
      arm(zero);
      const tick = () => {
        if (fired) return;
        if (performance.now() >= target) {
          fire();
          return;
        }
        watch = requestAnimationFrame(tick);
      };
      watch = requestAnimationFrame(tick);
      verify = setTimeout(
        () => {
          const pages = document.querySelectorAll(".intro-scene");
          for (let i = 0; i < pages.length; i++) {
            for (const a of pages[i].getAnimations()) {
              if (a instanceof CSSAnimation && typeof a.startTime === "number") {
                arm(a.startTime);
                return;
              }
            }
          }
        },
        Math.max(
          0,
          zero +
            RUNTIME_MS -
            HANDOFF_LEAD_MS -
            FILM_REVERIFY_LEAD_MS -
            performance.now()
        )
      );
    });
    return () => {
      stop();
      if (handoff) clearTimeout(handoff);
      if (verify) clearTimeout(verify);
      cancelAnimationFrame(watch);
    };
  }, []);

  /* the ground crew — one flag flip per page, fired a pre-roll
     before the page's own window (see FLAG_LEAD_MS): the render
     and the layer churn land while the outgoing page is still
     holding still, never on the cut's frame. the flag covers a
     page from mid-hold of the page before, through its hold, to
     the end of its exit — the stretch its keyframes alone can't
     keep it surfaced. anchored to the same first paint as the
     film; drift-tolerant in both directions, because every other
     stretch of a page's life is carried by its own running
     animations */
  useEffect(() => {
    let timers: ReturnType<typeof setTimeout>[] = [];
    const stop = filmZero((zero) => {
      /* from-now delays, same as the handoff: arming at
         hydration must not shift the flips by the hydration lag */
      timers = STARTS.map((start, i) =>
        setTimeout(
          () => setLive(i),
          Math.max(0, zero + start - FLAG_LEAD_MS - performance.now())
        )
      );
    });
    return () => {
      stop();
      timers.forEach(clearTimeout);
    };
  }, []);

  return (
    <div className="char-tex absolute inset-0 text-paper">
      <Margins />
      {/* the page — inset tracks the marginalia rows above. all
          seven pages live here stacked; the scene keyframes turn
          each one visible exactly in its window */}
      <div className="absolute inset-x-0 bottom-[max(2.5rem,9dvh)] top-[max(2.5rem,9dvh)] p-[2.5%] md:p-[4%]">
        {REEL.map((frame, i) => (
          <SceneFrame
            key={frame.id}
            frame={frame}
            i={i}
            near={i === live || i === live + 1}
          />
        ))}
      </div>
    </div>
  );
}

/* the marginalia — the header row above the film and the slate
   line under it. static for the film's whole life (every slate
   rides the clock, not react), so they memoize to nothing: a
   flag flip never touches them */
const Margins = memo(function Margins() {
  return (
    <>
      {/* marginalia — top. the max() keeps the row readable on
          squat viewports, where ۹dvh alone would pinch it */}
      <div className="absolute inset-x-0 top-0 z-10 flex h-[max(2.5rem,9dvh)] items-center justify-between px-4 md:px-8">
        <span className="paper-type paper-type--ash font-mono text-sm md:text-base">
          {site.name} — ۱۴۰۴
        </span>
        <span className="paper-type paper-type--ash hidden font-mono text-sm sm:block md:text-base">
          معرفی در ۷ ورودی
        </span>
      </div>

      {/* marginalia — bottom. one slate per page, every one on the
          same clock as the film above it */}
      <div className="absolute inset-x-0 bottom-0 z-10 flex h-[max(2.5rem,9dvh)] items-center justify-between gap-4 px-4 md:px-8">
        <div className="relative min-w-0 flex-1 self-stretch">
          {REEL.map((s, i) => (
            <span
              key={s.id}
              className="intro-slate paper-type paper-type--ash absolute inset-y-0 start-0 flex items-center font-mono text-sm md:text-base"
              style={{ "--t-in": AT(i), "--t-out": OUT_AT(i) } as CSSProperties}
            >
              {s.slate}
            </span>
          ))}
        </div>
        {/* pl-40 clears the fixed "رد شدن" chip that lives in this corner */}
        <span className="paper-type paper-type--ash hidden shrink-0 pl-40 font-mono text-sm sm:block md:text-base">
          برای رد شدن، هر جا کلیک کن
        </span>
      </div>
    </>
  );
});

/* one page of the reel, framed — memoized on `near` alone: a
   frame and everything glued to it (foxing, punches, tapes, the
   scene itself) is stable module data, so a flag flip re-renders
   ONLY the two frames whose standing layer actually changed.
   before, every flip re-reconciled all seven wrappers and every
   strip on them — on the cut's own frame, the beat the reader
   read as lag */
const SceneFrame = memo(function SceneFrame({
  frame,
  i,
  near,
}: {
  frame: ReelFrame;
  i: number;
  near: boolean;
}) {
  return (
    <div
      className={near ? "intro-scene intro-scene--live" : "intro-scene"}
      style={
        {
          "--t-in": AT(i),
          "--t-out": OUT_AT(i),
          /* the warm breath, 450ms before this page's window —
             the duration of the breath itself is the whole gap
             (the calc in .intro-scene): the page stays drawn
             at 0.4% for the entire breath, so a slow GPU has
             the full gap to raster it. the first page is on
             screen from frame one — it rasterizes with the
             load itself, so its breath is a zero-length no-op */
          "--t-warm": i === 0 ? "0ms" : `${STARTS[i] - 450}ms`,
          "--tilt": `${TILT[i]}deg`,
        } as CSSProperties
      }
    >
      <div className="relative h-full w-full">
        {/* the shadow, pre-blurred — a live drop-shadow chain
            here cost ~۲۵۰ms of tile raster per scene and froze
            every cut of the reel (see .scene-shadow) */}
        <div aria-hidden className="scene-shadow" />
        <div
          aria-hidden
          className="paper-skin paper-tex torn-all absolute inset-0"
        />
        {/* ledger-rule — the red binding rule down the page's
            spine; ps-20 on md keeps start-aligned scenes clear
            of it, and the rule stays inside the torn sheet */}
        <div className="intro-page ledger-rule relative h-full overflow-hidden px-6 py-[max(1.25rem,4dvh)] md:ps-20 md:pe-12 md:py-12">
          {/* the sheet itself, aged — every page of the reel:
            foxing under the ink, two binder punches down the
            spine, a fold some pages still carry */}
          <Foxing variant={( ["a", "b", "c"] as const)[i % 3]} />
          <PunchHoles />
          {CREASE[i] && <Crease corner={CREASE[i]} />}
          {frame.id === "hello" && <HelloScene />}
          {frame.id === "name" && <NameScene at={STARTS[1]} />}
          {frame.id === "point" && <PointScene at={STARTS[6]} />}
          {frame.word && <RoleScene scene={frame} at={STARTS[i]} idx={i} />}
        </div>
        {/* the شناسنامه page is clipped into the binder — one
            wire clip, next to the tapes */}
        {frame.id === "name" && (
          <PaperClip className="absolute -top-6 right-[30%] h-16 w-auto rotate-[8deg]" />
        )}
        <TapeStrip
          className={cn(
            "absolute -top-3 left-[9%] -rotate-6",
            i === 1 && "tape--washi"
          )}
        />
        <TapeStrip
          className={cn(
            "absolute -top-3 right-[11%] rotate-3",
            i === 4 && "tape--washi"
          )}
        />
      </div>
    </div>
  );
});

/* ── ورودی ۰۱ ──────────────────────────────────────────────── */
/* the greeting reads the visitor's clock — a three-line script
   in the page sets data-greeting on <html> before the first
   paint, CSS picks the hour's word, and only that one renders.
   scripts never arrive → the plain سلام shows instead */
/* memoized on purpose: the ground crew flips `live` at every
   cut, and an unmemoized scene tree re-reconciles ~four hundred
   elements on the very frame the compositor is doing its
   heaviest work — a dropped frame per transition that read as
   a freeze. the scenes take only stable props (module-level
   reel data, frame numbers), so they never need to re-render */
const HelloScene = memo(function HelloScene() {
  return (
    <div className="flex h-full flex-col items-center justify-center text-center">
      <p
        className="anim-fade font-mono text-sm text-pencil md:text-base"
        style={anim("0.1s", "0.25s")}
      >
        ورودی ۰۱ — سلام به وقتِ محلی
      </p>
      <h1
        className="anim-rise type-hello mt-1 font-hand leading-[1.6] text-ink"
        style={anim("0.08s", "0.45s")}
      >
        <span className="greet greet--fallback">سلام</span>
        <span className="greet greet--morning">صبح بخیر</span>
        <span className="greet greet--noon">ظهر بخیر</span>
        <span className="greet greet--afternoon">عصر بخیر</span>
        <span className="greet greet--night">شب بخیر</span>
        <span className="text-red">،</span>
      </h1>
      <div className="anim-draw origin-center" style={anim("0.45s", "0.35s")}>
        <Squiggle className="w-[min(82%,440px)]" />
      </div>
      {/* the pen dripped once under the underline — ink on the sheet */}
      <div className="anim-fade mt-2" style={anim("1.1s", "0.3s")}>
        <InkBlot className="h-7 w-10 -rotate-12 opacity-70" color="var(--ink)" />
      </div>
    </div>
  );
});

/* ── ورودی ۰۲ ──────────────────────────────────────────────── */
/* اسم من دلتا بی جی هست — the sentence, typeset: the label, the
   name in pressed red ink (two crooked lines, each word rising
   whole — Persian joins inside a word, splitting letters would
   tear the script apart), the handwritten close, and the mark
   itself — the bolt chopped into the sheet beside its own name,
   the seal on a شناسنامه */
const NameScene = memo(function NameScene({ at }: { at: number }) {
  const d = (ms: number) => `${at + ms}ms`;
  return (
    <div className="flex h-full flex-col items-center justify-center text-center">
      <p
        className="anim-fade font-mono text-sm text-pencil md:text-base"
        style={anim(d(0), "0.25s")}
      >
        ورودی ۰۲ — شناسنامه
      </p>
      <div className="mt-2 flex flex-row items-center justify-center gap-4 md:gap-9">
        {/* the sentence */}
        <div>
          <p
            className="anim-rise font-mono text-base text-pencil md:text-lg"
            style={anim(d(200), "0.4s")}
          >
            اسم من
          </p>
          {/* the word rises inside a mask with headroom at both
              edges — the press easing pops it a hair ABOVE its
              line before it settles in, and the pt keeps that
              overshoot from ever touching the clip */}
          <h1
            className="type-name font-display leading-[1.2]"
            aria-label={site.name}
          >
            <span className="block -rotate-[1.2deg]">
              <span className="block overflow-hidden pb-1 pt-[0.14em]">
                <span
                  className="anim-word paper-type paper-type--red paper-type--hard inline-block"
                  style={anim(d(450), "0.55s")}
                >
                  دلتا
                </span>
              </span>
            </span>
            <span className="block rotate-[0.9deg]">
              <span className="block overflow-hidden pb-2 pt-[0.14em]">
                <span
                  className="anim-word paper-type paper-type--red paper-type--hard inline-block"
                  style={anim(d(750), "0.55s")}
                >
                  بی جی
                </span>
              </span>
            </span>
          </h1>
          {/* …هست — the sentence lands */}
          <p
            className="anim-fade mt-3 font-hand text-3xl leading-[1.9] text-ink md:text-4xl"
            style={anim(d(1150), "0.3s")}
          >
            هست<span className="text-red">.</span>
          </p>
        </div>
        {/* the mark — the bolt pressed straight onto the page
            beside its own name: red ink into paper (multiply lets
            the tooth show through the ink, the way a real chop
            bites into the sheet — no print, no patch, no
            background of its own) */}
        <div
          className="anim-stamp shrink-0"
          style={
            {
              ...anim(d(1000), "0.38s"),
              "--stamp-rot": "-6deg",
              "--stamp-from-rot": "-14deg",
              "--stamp-scale": "1.3",
            } as CSSProperties
          }
        >
          <img
            src={site.logo}
            alt=""
            aria-hidden
            width={517}
            height={800}
            draggable={false}
            className="id-seal w-auto select-none mix-blend-multiply drop-shadow-[0_2px_6px_rgba(120,20,24,0.28)]"
          />
        </div>
      </div>
    </div>
  );
});

/* ── ورودی ۰۳ تا ۰۶ ────────────────────────────────────────── */
const RoleScene = memo(function RoleScene({
  scene,
  at,
  idx,
}: {
  scene: Scene;
  at: number;
  idx: number;
}) {
  const d = (ms: number) => `${at + ms}ms`;
  return (
    <div className={cn("relative flex h-full flex-col", ALIGN[scene.align ?? "c"])}>
      {/* the ghost entry number, bleeding through the page */}
      <span
        aria-hidden
        className="pointer-events-none absolute bottom-[2%] left-[3%] select-none font-display text-[34vmin] leading-none text-ink/[0.05]"
      >
        {faNum(String(idx - 1).padStart(2, "0"))}
      </span>

      <p
        className="anim-fade font-mono text-sm font-bold text-red md:text-base"
        style={anim(d(0), "0.18s")}
      >
        شغل {faNum(String(idx - 1).padStart(2, "0"))} از ۰۴
      </p>
      <h2
        className="anim-rise type-role relative mt-3 font-display leading-[1.3] text-ink"
        style={anim(d(0), "0.4s")}
      >
        {scene.word}
      </h2>
      <div
        className={cn(
          "anim-draw mt-2 origin-right",
          (scene.align ?? "c") === "bl" && "origin-left"
        )}
        style={anim(d(200), "0.3s")}
      >
        <Squiggle className="w-40 md:w-56" />
      </div>
    </div>
  );
});

/* ── ورودی ۰۷ ──────────────────────────────────────────────── */
/* نمونه کار های من — the last page before the catalogue opens:
   one line, one underline, nothing else — and the tightest
   timings in the reel, because the ink sheet is already rolling
   in from the edge while this line is still landing (see the
   REEL: the finale is a pointer, not a page) */
const PointScene = memo(function PointScene({ at }: { at: number }) {
  const d = (ms: number) => `${at + ms}ms`;
  return (
    <div className="relative flex h-full flex-col items-center justify-center text-center">
      <p
        className="anim-fade font-mono text-sm text-pencil md:text-base"
        style={anim(d(0), "0.25s")}
      >
        ورودی ۰۷ — نکته اصلی
      </p>
      <h2
        className="anim-rise type-point mt-2 font-hand leading-[1.7] text-ink"
        style={anim(d(60), "0.42s")}
      >
        نمونه کار های من<span className="text-red">:</span>
      </h2>
      <div
        className="anim-draw mt-4 origin-center"
        style={anim(d(340), "0.28s")}
      >
        <Squiggle className="w-[min(70%,380px)]" />
      </div>
    </div>
  );
});
