"use client";

import { memo, useCallback, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { site, base, type ViewId } from "@/config/site";
import { GrainOverlay, GrimeOverlay, DeskRing, DeskScraps, CornerDrop, InkSwipe, type WipeState } from "./effects";
import { Header } from "./chrome";
import { Intro } from "./intro";
import { IndexPanel } from "./catalogue";
import { ContactPanel, ProjectsPanel, SkillsPanel } from "./sections";

type Stage = "intro" | "shell";

const VIEW_LABELS: Record<ViewId, string> = {
  index: "← فهرست",
  projects: "← ۰۱ / نمونه کارها",
  skills: "← ۰۲ / مهارت‌ها",
  contact: "← ۰۳ / درباره من",
};

/* the swipe pair, in ms — must stay in lockstep with
   .ink-wipe--closing / --opening in globals.css */
const WIPE_COVER_MS = 440;
const WIPE_UNCOVER_MS = 400;

/* motion preference without an animation runtime — the CSS side
   of the house already freezes its keyframes in the media query;
   this extends the same courtesy to the stage machine */
function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const set = () => setReduced(mq.matches);
    set();
    mq.addEventListener("change", set);
    return () => mq.removeEventListener("change", set);
  }, []);
  return reduced;
}

/* the catalogue itself, memoized: the wipe state changes three
   times per transition (closing, opening, idle), and each of
   those changes used to re-render the whole catalogue — header,
   panels, every strip glued to them — putting a full-tree
   reconcile on the very frame the ink sheet starts rolling (and
   again while it pulls away: the stutter at the swipe's start).
   the props here are stable for the whole life of a view, so the
   frame bails unless the view itself actually changed */
const ShellFrame = memo(function ShellFrame({
  view,
  onHome,
  onNavigate,
}: {
  view: ViewId;
  onHome: () => void;
  onNavigate: (v: ViewId) => void;
}) {
  return (
    <>
      <Header onHome={onHome} />
      {/* the swap happens behind the ink wipe — a whisper of
          fade on the fresh view is all the choreography left */}
      <main key={view} className="view-swap flex flex-1 flex-col">
        {view === "index" && <IndexPanel onNavigate={onNavigate} />}
        {view === "projects" && <ProjectsPanel onHome={onHome} />}
        {view === "skills" && <SkillsPanel onHome={onHome} />}
        {view === "contact" && <ContactPanel onHome={onHome} />}
      </main>
    </>
  );
});

/**
 * دفتر. هر بار که صفحه باز می‌شود، سینما از همان سلام پخش می‌شود —
 * بدون کوکی، بدون حافظه. رفرش یعنی فیلم از اول.
 */
export function Experience() {
  /* the archive opens on the cinema on every visit — no loading
     screen, the first scene (سلام) is in the very first paint and
     the whole reel runs on CSS, scripts or no scripts. the only
     door straight to the catalogue is «?skip» — read at hydration
     below (a static export has no server to read it for us) */
  const [phase, setPhase] = useState<Stage>("intro");
  const [view, setView] = useState<ViewId>("index");
  const [wipe, setWipe] = useState<WipeState>("idle");
  const [wipeLabel, setWipeLabel] = useState("");
  /* the catalogue, mounted ahead of the curtain call — see the
     wing call below */
  const [shellWarm, setShellWarm] = useState(false);
  /* the wing call's flag, readable inside go() without giving the
     callback a new identity — the paint gate gives the catalogue's
     first-ever mount more headroom than a warm one */
  const shellWarmRef = useRef(false);
  useEffect(() => {
    shellWarmRef.current = shellWarm;
  }, [shellWarm]);
  /* the catalogue's stage dressing — inert, aria-hidden,
     pointer-dead — stays ON through the handoff's swap commit
     and only comes off together with the uncover: stripping it
     in the swap's own commit invalidates style on the whole
     catalogue tree exactly when the reveal needs every frame.
     the menu paints identically either way — inert changes
     pointer and focus, not pixels — so the reader never sees the
     difference; only the tab ring and the pointer wait a beat,
     behind an ink sheet anyway */
  const [shellLive, setShellLive] = useState(false);
  const busyRef = useRef(false);
  /* every pending timer and rAF of an in-flight wipe, cancelled
     wholesale if the shell ever unmounts mid-transition */
  const disposeRef = useRef<Array<() => void>>([]);
  const reduced = usePrefersReducedMotion();

  /* the cinema's retirement — the film over, the wrapper flips
     fully transparent in one discrete step (see .cinema-retire)
     and only unmounts a beat later: tearing down the seven-page
     tree in the swap's own commit stalled the first frames of
     the reveal by ~۱۵۰ms in dev — the dead beat the reader
     reads as stuck. deferred, the teardown lands while the
     uncover is pure compositor work and the main thread is idle */
  const [cinemaHidden, setCinemaHidden] = useState(false);

  /* motion-sensitive visitors walk straight past the cinema */
  const stage: Stage = reduced ? "shell" : phase;

  /* stage and view in refs, so goHome keeps one identity for the
     app's whole life — the memoized catalogue then bails out of
     the handoff render entirely instead of reconciling the whole
     tree on the very frames the reveal needs. synced in an
     effect: event handlers only ever fire after it has run */
  const stageRef = useRef<Stage>("intro");
  const viewRef = useRef<ViewId>("index");
  useEffect(() => {
    stageRef.current = stage;
    viewRef.current = view;
  }, [stage, view]);

  /* the retire timer — arms the moment the stage leaves the
     cinema (handoff, skip, or reduced motion) and unmounts the
     transparent wrapper a beat later */
  useEffect(() => {
    if (stage === "intro" || cinemaHidden) return;
    const id = setTimeout(() => setCinemaHidden(true), 650);
    return () => clearTimeout(id);
  }, [stage, cinemaHidden]);

  /* clean up pending timers and frames */
  useEffect(
    () => () => disposeRef.current.forEach((dispose) => dispose()),
    []
  );

  /* «?skip» — the static-hosting one-way ticket. the prerendered
     HTML always carries the cinema, so the ticket is honored
     here, at hydration: every stage flag the server-side read
     used to set flips at once, and the param leaves the address
     bar so the next reload gets the full cinema again, exactly
     like every other visit. the flip rides a requestAnimationFrame
     — one committed paint of the hydrated reel, then the swap,
     never a state change racing the first commit */
  useEffect(() => {
    if (!window.location.search.includes("skip")) return;
    window.history.replaceState(null, "", window.location.pathname);
    const honor = () => {
      setPhase("shell");
      setShellWarm(true);
      shellWarmRef.current = true;
      setShellLive(true);
      setCinemaHidden(true);
    };
    const id = requestAnimationFrame(honor);
    return () => cancelAnimationFrame(id);
  }, []);

  /* the wing call — mid-film, on the شناسنامه page holding still
     (its own animation long spent, the next cut a second away),
     the catalogue slides into the tree under the cinema's opaque
     cover. it lays out and paints once, there, in the dark, so
     the closing handoff reveals an already-painted menu instead
     of mounting one behind the ink sheet: that first mount is a
     full catalogue's paint owed in a single covered beat — the
     pause a mid-phone reads as a stuck transition. a skip before
     the wing call still gets its head start: the shell also
     mounts the moment a wipe starts closing (see the render).
     on a phone the mount lands in IDLE time, not on the reel's
     clock: a slow device still playing an early scene at ۳.۸s
     real-time would otherwise owe the whole catalogue's layout
     and paint right in the middle of the film's frames — the
     exact stutter the wing call exists to prevent. the idle
     callback defers to whatever the phone is doing (animating,
     rastering) and only spends the idle: every frame of the reel
     keeps its budget, and the deadline guarantees the mount
     still happens well before the curtain call. Safari has no
     requestIdleCallback — it keeps the old timer, and its
     devices are quick enough not to notice */
  useEffect(() => {
    if (shellWarm) return;
    let idleId: number | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const mount = () => setShellWarm(true);
    const mountWhenIdle = () => {
      if (typeof window.requestIdleCallback === "function") {
        idleId = window.requestIdleCallback(mount, { timeout: 2500 });
      } else {
        timer = setTimeout(mount, 0);
      }
    };
    timer = setTimeout(mountWhenIdle, 3800);
    return () => {
      if (timer) clearTimeout(timer);
      if (idleId !== undefined && typeof window.cancelIdleCallback === "function") {
        window.cancelIdleCallback(idleId);
      }
    };
  }, [shellWarm]);

  /* the pre-mounted catalogue makes the page taller than the
     film covering it — the reader must not be able to scroll the
     invisible menu beneath the cinema (any scroll they stole
     would surface at the handoff, menu open mid-page). the
     document is clipped for exactly the cinema's life, and the
     handoff itself homes the scroll — belt and braces for the
     elastic scrollers */
  const prevStage = useRef<Stage>("intro");
  useEffect(() => {
    if (prevStage.current === "intro" && stage === "shell") {
      window.scrollTo(0, 0);
    }
    prevStage.current = stage;
    const el = document.documentElement;
    if (stage === "intro") {
      el.style.overflow = "hidden";
      el.style.overflow = "clip";
    } else {
      el.style.overflow = "";
    }
    return () => {
      el.style.overflow = "";
    };
  }, [stage]);

  /* the only allowed transition: ink swipes in, swap, ink swipes out.
     the sheet is thrown in (۴۴۰ms), the tree swaps behind it, and the
     pull-back is paint-gated, not clock-gated: two rAFs after the
     swap is one committed frame of the fresh view, so the sheet only
     ever rolls off a screen that has really drawn. but every gate is
     CAPPED and the whole run has a watchdog: a stalled rAF, a
     clamped timer or a lost link in the old chain could park a
     covered screen — or wedge the busy flag stuck true, killing
     every later transition — for as long as the weakest link took.
     now every step is idempotent and the sequence force-completes
     within its deadline no matter what */
  const go = useCallback(
    (target: { stage: Stage; view?: ViewId }, label: string) => {
      if (busyRef.current) return;
      const apply = () => {
        setPhase(target.stage);
        if (target.view) setView(target.view);
      };
      if (reduced) {
        apply();
        /* no sheet to hide behind — the jump itself is the honest
           cut a motion-sensitive reader asked for */
        window.scrollTo(0, 0);
        setShellLive(true);
        return;
      }
      busyRef.current = true;
      setWipeLabel(label);
      setWipe("closing");
      const later = (fn: () => void, ms: number) => {
        const id = setTimeout(fn, ms);
        disposeRef.current.push(() => clearTimeout(id));
      };
      /* the stairs — apply behind the covered screen, reveal once
         the fresh view has honestly painted, then idle. each step
         guards itself: the happy path and the watchdog can both
         walk them without double effects */
      let applied = false;
      let revealed = false;
      let finished = false;
      const applyNow = () => {
        if (applied) return;
        applied = true;
        apply();
        /* the sheet is fully down — the one covered beat where the
           whole document can be re-homed for free. every department
           opens at its head: the corner's ink drop, the masthead,
           the first line, not wherever the last room was left
           scrolled. belt-and-braces with the intro handoff's own
           homing above */
        window.scrollTo(0, 0);
      };
      const revealNow = () => {
        applyNow();
        if (revealed) return;
        revealed = true;
        setWipe("opening");
        /* the dressing comes off with the sheet — a light commit
           beside a compositor-driven pull, never in the swap's
           critical frames */
        setShellLive(true);
        later(finish, WIPE_UNCOVER_MS);
      };
      const finish = () => {
        revealNow();
        if (finished) return;
        finished = true;
        setWipe("idle");
        busyRef.current = false;
      };
      /* the paint gate's cap — how long the reveal may wait on the
         two frames. a warm catalogue only owes a re-render, but a
         cold one (a skip, or scripts that arrived after the film)
         owes its first layout and paint behind the sheet */
      const GATE_MS = shellWarmRef.current ? 350 : 900;
      later(() => {
        const swappedAt = performance.now();
        applyNow();
        /* first rAF fires before the commit's frame has painted,
           the second before the one after — by then the fresh view
           has honestly drawn; the uncover starts on the very next
           task, no dead hold between the frames */
        const gate = (frames: number) => {
          if (frames <= 0 || performance.now() - swappedAt >= GATE_MS) {
            later(revealNow, 0);
            return;
          }
          const id = requestAnimationFrame(() => gate(frames - 1));
          disposeRef.current.push(() => cancelAnimationFrame(id));
        };
        gate(2);
      }, WIPE_COVER_MS);
      /* the watchdog — the hard deadline of the whole run: whatever
         was lost along the way, the reveal happens and the busy
         flag comes home. in the happy path it finds every step
         already done and costs nothing */
      later(finish, WIPE_COVER_MS + GATE_MS + WIPE_UNCOVER_MS + 450);
    },
    [reduced]
  );

  const goToView = useCallback(
    (v: ViewId) => go({ stage: "shell", view: v }, VIEW_LABELS[v]),
    [go]
  );
  const goHome = useCallback(() => {
      /* the masthead name, clicked while already home, would run
         a ۱.۶s ink wipe to nowhere — quietly decline (read through
         refs so the callback keeps one identity for life, and the
         memoized catalogue bails out of the handoff render) */
      if (stageRef.current === "shell" && viewRef.current === "index") return;
      go({ stage: "shell", view: "index" }, VIEW_LABELS.index);
    },
    [go]
  );
  const skipIntro = useCallback(() => {
    go({ stage: "shell", view: "index" }, "← رد کردن مقدمه");
  }, [go]);
  const finishIntro = useCallback(() => {
    go({ stage: "shell", view: "index" }, "← فهرست");
  }, [go]);

  /* keys — during the intro, any unmodified key walks past the
     cinema; in the shell, 1 · 2 · 3 open departments, esc comes home */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (busyRef.current) return;
      if (stage === "intro") {
        /* leave browser shortcuts (ctrl/meta/alt combos) alone */
        if (!e.metaKey && !e.ctrlKey && !e.altKey) skipIntro();
        return;
      }
      if (e.key === "Escape" && view !== "index") {
        goHome();
        return;
      }
      if (view === "index") {
        if (e.key === "1") goToView("projects");
        if (e.key === "2") goToView("skills");
        if (e.key === "3") goToView("contact");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [stage, view, goHome, goToView, skipIntro]);

  /* the shell in the wings is inert while the film holds the
     screen — no pointer, no focus, no screen reader — and stays
     so until the uncover actually starts pulling (see shellLive) */
  const standby = stage === "intro" || !shellLive;

  return (
    /* relative + overflow-x-clip: the wrapper is the containing
       block for the corner splash's absolute bleed — the splash
       pokes a few px past the desk's left edge (its whole point:
       thrown against the frame), and in RTL that left edge is the
       inline END, so the browser used to mint a ۲۲px horizontal
       scroll region out of it — a page that wobbles sideways under
       a finger. clipped here, the off-screen bleed stays exactly
       as invisible as the glass always made it, and the desk can
       no longer scroll sideways at all. clip (not hidden) never
       mints a scroll container, and the fixed furniture above
       (grain, grime, cinema, chip) ignores a non-transformed
       ancestor's clip entirely */
    <div className="text-paper relative overflow-x-clip">
      <GrainOverlay />
      <GrimeOverlay />
      {/* the desk itself — under every strip and card, above only
          the charcoal it stains. the scraps are litter in the
          margins, the ring is where a cup once sat, and the
          splash is the first throw of red ink, landed where the
          first page begins. absolute in the document, not fixed
          to the glass: it scrolls with the pages like anything
          lying on the desk */}
      <CornerDrop />
      <DeskRing />
      <DeskScraps />

      {/* the catalogue in the wings — mounted mid-film (the wing
          call above) so its first layout and paint happen long
          before the curtain call; the handoff then reveals an
          already-painted menu instead of mounting one behind the
          ink sheet. while the film still holds the screen the
          stand-in is inert: no pointer, no focus, no screen
          reader — waiting in the dark under the cinema's opaque
          cover, laid out exactly as it will stand */}
      {(stage === "shell" || shellWarm || wipe === "closing") && (
        <div
          inert={standby || undefined}
          aria-hidden={standby || undefined}
          className={cn(
            "relative z-10 flex min-h-dvh flex-col",
            standby && "shell-standby"
          )}
        >
          <ShellFrame view={view} onHome={goHome} onNavigate={goToView} />
        </div>
      )}

      {(stage === "intro" || !cinemaHidden) && (
        /* the whole cinema is one big skip button — a tap anywhere
           walks past it; the chip stays as the visible affordance.
           once the stage has moved on, the wrapper retires: fully
           transparent, blind to the pointer, out of the reader's
           hair — until its teardown lands and it unmounts */
        <div
          aria-hidden={stage !== "intro" || undefined}
          className={cn(
            "fixed inset-0 z-[60] overflow-hidden",
            stage !== "intro" && "cinema-retire"
          )}
          onClick={stage === "intro" ? skipIntro : undefined}
        >
          <Intro onComplete={finishIntro} />
        </div>
      )}

      {stage === "intro" && (
        /* an anchor, not a button: before hydration — on a
           connection where the scripts are still in flight — the
           href is a real navigation the browser can take with zero
           javascript; once hydrated, preventDefault wins and the
           ink swipe does the honourable thing instead */
        <a
          href={`${base}/?skip`}
          onClick={(e) => {
            e.preventDefault();
            skipIntro();
          }}
          /* safe-area aware: on notched phones the chip rides above
             the home indicator instead of over it */
          className="press-dip paper-type paper-type--ash fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] left-[max(1.25rem,env(safe-area-inset-left))] z-[70] inline-flex min-h-11 select-none items-center px-3 py-2 font-mono text-sm hover:[--ink-fill:var(--red)] md:bottom-6 md:left-8 md:text-base"
        >
          رد شدن ←
        </a>
      )}

      <InkSwipe state={wipe} label={wipeLabel} />

      {/* screen-reader name line — the faces all carry full persian
          + latin, preloaded with the document itself */}
      <span className="sr-only font-display">
        {site.name} — {site.roles.join("، ")}
      </span>
    </div>
  );
}
