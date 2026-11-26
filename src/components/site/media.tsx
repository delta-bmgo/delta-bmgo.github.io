"use client";

import {
  memo,
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/utils";
import {
  faNum,
  aparatEmbed,
  aparatPage,
  asset,
  base,
  type Block,
  type DownloadItem,
} from "@/config/site";
import { dims } from "@/config/dims";
import {
  Foxing,
  SheetBehind,
  StampBadge,
  Staple,
  TapeStrip,
} from "./effects";

/* ══════════════════════════════════════════════════════════════
   the media department — every block the archive's pages show:
   the house's own paper video player, aparat embeds, framed
   photographs, gallery walls with a lightbox, and download
   buttons. one grammar, rendered by <Blocks /> at the bottom.
   ══════════════════════════════════════════════════════════════ */

/* css-animation timing, same as everywhere in the house */
const anim = (delay: string, dur?: string) =>
  ({ "--anim-delay": delay, ...(dur && { "--anim-dur": dur }) }) as CSSProperties;

/* the dims map keys /public paths; a build under a base path
   (the github.io/<repo> preview phase) carries the prefix in
   its urls — strip it, and both spellings resolve to the one
   asset */
const sizeOf = (src: string): [number, number] | undefined =>
  dims[base ? src.slice(base.length) : src];

const TILT = ["-rotate-[0.8deg]", "rotate-[0.6deg]", "-rotate-[0.5deg]", "rotate-[0.9deg]"];

/* ── little machine glyphs — the player's controls are the one
   place the house admits clean geometry: they are machinery,
   not manuscript. stroke-based, tiny, crisp ─────────────────── */
const Ico = {
  play: (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M7 4.8v14.4c0 .8.9 1.3 1.6.9l11-7.2a1.05 1.05 0 0 0 0-1.8l-11-7.2c-.7-.4-1.6.1-1.6.9Z" />
    </svg>
  ),
  pause: (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <rect x="6" y="4.5" width="4.4" height="15" rx="1.3" />
      <rect x="13.6" y="4.5" width="4.4" height="15" rx="1.3" />
    </svg>
  ),
  vol: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M4 9.5v5h3.4l4.6 3.8V5.7L7.4 9.5H4Z" fill="currentColor" stroke="none" />
      <path d="M15.5 8.6a5 5 0 0 1 0 6.8M18 6.2a8.4 8.4 0 0 1 0 11.6" />
    </svg>
  ),
  volX: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" aria-hidden>
      <path d="M4 9.5v5h3.4l4.6 3.8V5.7L7.4 9.5H4Z" fill="currentColor" stroke="none" />
      <path d="m15.5 9.5 5 5m0-5-5 5" />
    </svg>
  ),
  full: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
    </svg>
  ),
  download: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M12 3.5v11m0 0 4.2-4.2M12 14.5l-4.2-4.2" />
      <path d="M4.5 18.5v1a1.5 1.5 0 0 0 1.5 1.5h12a1.5 1.5 0 0 0 1.5-1.5v-1" />
    </svg>
  ),
  external: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M14 4h6v6M20 4l-9 9" />
      <path d="M19 13.5v4.6a1.9 1.9 0 0 1-1.9 1.9H5.9A1.9 1.9 0 0 1 4 18.1V6.9A1.9 1.9 0 0 1 5.9 5h4.6" />
    </svg>
  ),
};

/* ── the paper miniplayer ──────────────────────────────────────
   a local file, streamed from this server (byte ranges: scrub
   anywhere, instantly), on a torn paper slip with a control
   dock below: play/pause · persian-digit timecode · red-ink
   seek bar · volume · fullscreen · download. the dock is always
   visible (paper machinery, not a hover overlay — a finger
   never hovers), and the whole card is what goes fullscreen so
   the paper rides all the way up                                             */
export const PaperPlayer = memo(function PaperPlayer({
  src,
  file,
  label,
}: {
  src: string;
  file?: string;
  label?: string;
}) {
  const boxRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [dur, setDur] = useState(0);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(1);
  const [volLocked, setVolLocked] = useState(false);
  const [full, setFull] = useState(false);

  /* iOS keeps volume read-only — detect on the element's first
     stir (an event callback, so the state settles off the mount
     render), quietly */
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    const detect = () => {
      const before = v.volume;
      v.volume = before === 1 ? 0.6 : 1;
      if (Math.abs(v.volume - before) < 0.01) setVolLocked(true);
      v.volume = before;
    };
    v.addEventListener("loadstart", detect, { once: true });
    return () => v.removeEventListener("loadstart", detect);
  }, []);

  /* the projectionist's state mirror */
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    const onTime = () => setTime(v.currentTime);
    const onMeta = () => setDur(v.duration || 0);
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    const onVol = () => {
      setMuted(v.muted);
      setVolume(v.volume);
    };
    v.addEventListener("timeupdate", onTime);
    v.addEventListener("loadedmetadata", onMeta);
    v.addEventListener("durationchange", onMeta);
    v.addEventListener("play", onPlay);
    v.addEventListener("pause", onPause);
    v.addEventListener("volumechange", onVol);
    return () => {
      v.removeEventListener("timeupdate", onTime);
      v.removeEventListener("loadedmetadata", onMeta);
      v.removeEventListener("durationchange", onMeta);
      v.removeEventListener("play", onPlay);
      v.removeEventListener("pause", onPause);
      v.removeEventListener("volumechange", onVol);
    };
  }, []);

  /* fullscreen state — wherever the platform reports it */
  useEffect(() => {
    const sync = () =>
      setFull(
        !!document.fullscreenElement ||
          !!(document as Document & { webkitFullscreenElement?: Element }).webkitFullscreenElement
      );
    document.addEventListener("fullscreenchange", sync);
    document.addEventListener("webkitfullscreenchange", sync);
    return () => {
      document.removeEventListener("fullscreenchange", sync);
      document.removeEventListener("webkitfullscreenchange", sync);
    };
  }, []);

  const togglePlay = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) v.play().catch(() => {});
    else v.pause();
  }, []);

  const seek = useCallback(
    (val: number) => {
      const v = videoRef.current;
      if (!v || !Number.isFinite(v.duration)) return;
      v.currentTime = (val / 1000) * v.duration;
      setTime(v.currentTime);
    },
    []
  );

  const changeVol = useCallback((val: number) => {
    const v = videoRef.current;
    if (!v) return;
    v.volume = val / 100;
    if (val > 0 && v.muted) v.muted = false;
    if (val === 0) v.muted = true;
  }, []);

  const toggleMute = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = !v.muted;
  }, []);

  const toggleFull = useCallback(() => {
    const box = boxRef.current;
    const vid = videoRef.current;
    if (!box) return;
    const doc = document as Document & {
      webkitFullscreenElement?: Element;
      webkitExitFullscreen?: () => void;
    };
    const boxAny = box as HTMLDivElement & {
      webkitRequestFullscreen?: () => Promise<void>;
    };
    const vidAny = vid as
      | (HTMLVideoElement & { webkitEnterFullscreen?: () => void })
      | undefined;
    if (document.fullscreenElement || doc.webkitFullscreenElement) {
      if (document.exitFullscreen) void document.exitFullscreen();
      else doc.webkitExitFullscreen?.();
      return;
    }
    if (box.requestFullscreen) {
      box.requestFullscreen().catch(() => vidAny?.webkitEnterFullscreen?.());
    } else if (boxAny.webkitRequestFullscreen) {
      Promise.resolve(boxAny.webkitRequestFullscreen()).catch(() => {});
    } else {
      /* iPhone — the video element itself is the only thing that
         may go fullscreen there, and the platform player brings
         its own controls along */
      vidAny?.webkitEnterFullscreen?.();
    }
  }, []);

  const pct = dur > 0 ? Math.min(100, (time / dur) * 100) : 0;

  /* the film's true aspect, from the dims map — the stage
     reserves it before the metadata ever arrives, so the folder
     page below never reflows as its players learn their shapes */
  const box = sizeOf(src);

  return (
    <div ref={boxRef} className="player relative select-none">
      <SheetBehind className="inset-x-3 -bottom-2 top-3 rotate-[0.7deg]" />
      {/* no torn clip on this card — a tear deep enough to read
          would eat the control dock that lives at the card's
          foot; the sheet under (torn) and the tape above carry
          the paper instead, and the video keeps every pixel the
          platform gave it */}
      <div className="player-card paper-skin paper-tex aged page-shadow relative">
        {/* the stage rides above the card's press-bite overlay
            (z-2): video is machinery, not paper — the tooth stays
            on the frame and the dock, and the film itself stays
            pristine */}
        <div
          className="player-stage relative z-[3] bg-char/95"
          style={box ? { aspectRatio: `${box[0]} / ${box[1]}` } : undefined}
        >
          <video
            ref={videoRef}
            src={src}
            preload="metadata"
            playsInline
            onClick={togglePlay}
            className="block h-full w-full"
            aria-label={label ?? "پخش‌کننده‌ی ویدیو"}
          />
          {/* the big red door — the stage's whole face opens the film */}
          <button
            type="button"
            onClick={togglePlay}
            aria-label={playing ? "توقف" : "پخش"}
            className={cn(
              "player-bigplay press-dip paper-skin--fine absolute inset-0 m-auto grid h-16 w-16 place-items-center rounded-full bg-paper/95 text-red shadow-[0_4px_18px_rgba(0,0,0,0.55)] transition-opacity duration-200 md:h-[4.5rem] md:w-[4.5rem]",
              playing && "pointer-events-none opacity-0"
            )}
          >
            <span className="block h-7 w-7 md:h-8 md:w-8">{Ico.play}</span>
          </button>
        </div>

        {/* the control dock — always laid out, never a hover trick */}
        <div className="paper-skin--fine relative flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-ink/15 px-3 py-2.5 md:gap-x-4 md:px-5 md:py-3">
          <button
            type="button"
            onClick={togglePlay}
            aria-label={playing ? "توقف" : "پخش"}
            className="press-dip grid h-9 w-9 place-items-center rounded-full text-ink transition-colors hover:bg-red hover:text-paper"
          >
            <span className="block h-[1.15rem] w-[1.15rem]">{playing ? Ico.pause : Ico.play}</span>
          </button>

          <span dir="ltr" className="font-mono text-sm tabular-nums text-pencil md:text-base">
            {faNum(fmtTime(time))}
            <span className="mx-1 text-ink/30">/</span>
            {faNum(fmtTime(dur))}
          </span>

          <input
            type="range"
            min={0}
            max={1000}
            value={dur > 0 ? Math.round((time / dur) * 1000) : 0}
            onChange={(e) => seek(Number(e.target.value))}
            aria-label="جابه‌جایی در ویدیو"
            className="player-seek order-last min-w-[9rem] flex-1 basis-full md:order-none md:basis-auto"
            style={{ "--fill": `${pct}%` } as CSSProperties}
          />

          <div className="ms-auto flex items-center gap-2 md:gap-3">
            <button
              type="button"
              onClick={toggleMute}
              aria-label={muted ? "صدا روشن" : "بی‌صدا"}
              className="press-dip grid h-9 w-9 place-items-center rounded-full text-ink transition-colors hover:bg-red hover:text-paper"
            >
              <span className="block h-[1.2rem] w-[1.2rem]">{muted || volume === 0 ? Ico.volX : Ico.vol}</span>
            </button>
            {!volLocked && (
              <input
                type="range"
                min={0}
                max={100}
                value={muted ? 0 : Math.round(volume * 100)}
                onChange={(e) => changeVol(Number(e.target.value))}
                aria-label="بلندی صدا"
                className="player-vol hidden w-[4.5rem] sm:block"
                style={{ "--fill": `${muted ? 0 : volume * 100}%` } as CSSProperties}
              />
            )}
            <button
              type="button"
              onClick={toggleFull}
              aria-label="تمام‌صفحه"
              className="press-dip grid h-9 w-9 place-items-center rounded-full text-ink transition-colors hover:bg-red hover:text-paper"
            >
              <span className="block h-[1.15rem] w-[1.15rem]">{Ico.full}</span>
            </button>
            {file && (
              <a
                href={src}
                download={file}
                aria-label={`دانلود ${file}`}
                className="press-dip grid h-9 w-9 place-items-center rounded-full text-ink transition-colors hover:bg-red hover:text-paper"
              >
                <span className="block h-[1.2rem] w-[1.2rem]">{Ico.download}</span>
              </a>
            )}
          </div>
        </div>
      </div>
      <TapeStrip className="absolute -top-2.5 left-[9%] -rotate-6" />
    </div>
  );
});

function fmtTime(t: number): string {
  if (!Number.isFinite(t) || t < 0) return "0:00";
  const m = Math.floor(t / 60);
  const s = Math.floor(t % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

/* ── an aparat film, embedded ─────────────────────────────────
   the platform's own player inside a paper frame (their chrome,
   their controls — play, seek, volume, fullscreen), with the
   door back to aparat itself always open beside it. lazy: the
   iframe only loads as it nears the glass ──────────────────── */
export function AparatFrame({ hash, label }: { hash: string; label?: string }) {
  return (
    <div className="relative">
      <SheetBehind className="inset-x-3 -bottom-2 top-3 -rotate-[0.7deg]" />
      {/* clean-cut card, same as the miniplayer: a torn edge
          would bite into the aparat door strip at the foot */}
      <div className="paper-skin paper-tex aged page-shadow relative">
        <div className="relative z-[3] w-full" style={{ aspectRatio: "100 / 57" }}>
          <iframe
            src={aparatEmbed(hash)}
            title={label ?? "ویدیوی آپارات"}
            loading="lazy"
            allowFullScreen
            webkitallowfullscreen="true"
            mozallowfullscreen="true"
            referrerPolicy="strict-origin-when-cross-origin"
            className="absolute inset-0 h-full w-full border-0 bg-char/90"
          />
        </div>
        <div className="paper-skin--fine flex flex-wrap items-center justify-between gap-3 border-t border-ink/15 px-3 py-2.5 md:px-5 md:py-3">
          <a
            href={aparatPage(hash)}
            target="_blank"
            rel="noreferrer"
            className="press-sink paper-skin--fine group inline-flex min-h-11 items-center gap-2.5 border-2 border-ink/25 px-3.5 py-1.5 font-mono text-sm text-ink transition-colors hover:border-red hover:text-red md:text-base"
          >
            <span className="h-[1.1rem] w-[1.1rem] transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5">
              {Ico.external}
            </span>
            باز کردن در آپارات
          </a>
          <span className="font-mono text-sm text-pencil md:text-base">
            {label ? <>{label} — </> : null}پخش از سرورِ آپارات
          </span>
        </div>
      </div>
      <TapeStrip className="absolute -top-2.5 right-[8%] rotate-2" />
    </div>
  );
}

/* ── one framed photograph ──────────────────────────────────── */
export function FramedPhoto({
  src,
  alt,
  onClick,
  className,
}: {
  src: string;
  alt?: string;
  onClick?: () => void;
  className?: string;
}) {
  const Comp = onClick ? "button" : "div";
  return (
    <Comp
      {...(onClick ? { type: "button" as const, onClick } : {})}
      className={cn("group relative block w-full overflow-visible", className)}
    >
      <div className="paper-skin paper-tex aged relative p-2 md:p-2.5">
        {/* z-3 rides above the card's press-bite overlay (z-2): media
            is machinery, not paper — the tooth stays on the mat, the
            photograph stays pristine (same grammar as .player-stage) */}
        <div className="aged relative z-[3] overflow-hidden bg-char/20">
          <img
            src={asset(src)}
            alt={alt ?? ""}
            loading="lazy"
            decoding="async"
            draggable={false}
            {...(sizeOf(src) ? { width: sizeOf(src)![0], height: sizeOf(src)![1] } : {}) }
            className="block w-full select-none transition-transform duration-300 group-hover:scale-[1.02]"
          />
        </div>
      </div>
    </Comp>
  );
}

/* ── the gallery wall — masonry on paper frames, a lightbox
   above when a frame is chosen. no two frames hang straight ── */
export function GalleryWall({
  images,
  alt,
}: {
  images: { src: string; alt?: string }[];
  alt?: string;
}) {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <div className="relative">
      <div className="columns-2 gap-4 md:columns-3 md:gap-5">
        {images.map((img, i) => (
          <button
            key={img.src}
            type="button"
            onClick={() => setOpen(i)}
            className={cn(
              "anim-rise group relative mb-4 block w-full break-inside-avoid md:mb-5",
              TILT[i % 4]
            )}
            style={anim(`${(i % 6) * 0.05}s`, "0.4s")}
            aria-label={`${faNum(i + 1)} از ${faNum(images.length)} — بزرگ‌نمایی`}
          >
            <div className="paper-lift paper-skin paper-tex aged relative p-2 md:p-2.5">
              <Foxing variant={(["a", "b", "c"] as const)[i % 3]} />
              {/* z-3 above the press-bite (z-2) — the frames keep the
                  tooth on their mats, the photographs stay clean */}
              <div className="aged relative z-[3] overflow-hidden bg-char/20">
                <img
                  src={asset(img.src)}
                  alt={img.alt ?? alt ?? ""}
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                  {...(sizeOf(img.src) ? { width: sizeOf(img.src)![0], height: sizeOf(img.src)![1] } : {})}
                  className="block w-full select-none transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </div>
            </div>
          </button>
        ))}
      </div>
      {/* the lightbox is PORTALED to the body, not rendered here:
          the gallery lives inside a content-visibility section,
          and paint containment makes that section the containing
          block for its fixed descendants — a lightbox born there
          would center itself in the middle of the SECTION, a
          thousand pixels off-screen. from the body it covers the
          viewport, as a lamp over the desk should */}
      {open !== null &&
        createPortal(
          <Lightbox
            images={images}
            index={open}
            onClose={() => setOpen(null)}
            onIndex={setOpen}
          />,
          document.body
        )}
    </div>
  );
}

/* ── the lightbox — the desk lamp, alone in the dark ─────────── */
function Lightbox({
  images,
  index,
  onClose,
  onIndex,
}: {
  images: { src: string; alt?: string }[];
  index: number;
  onClose: () => void;
  onIndex: (i: number) => void;
}) {
  const next = useCallback(
    () => onIndex((index + 1) % images.length),
    [index, images.length, onIndex]
  );
  const prev = useCallback(
    () => onIndex((index - 1 + images.length) % images.length),
    [index, images.length, onIndex]
  );

  useEffect(() => {
    const el = document.documentElement;
    const prevOv = el.style.overflow;
    el.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      /* RTL reading: the left arrow advances (the reading
         direction), the right arrow goes back */
      if (e.key === "ArrowLeft") next();
      if (e.key === "ArrowRight") prev();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      el.style.overflow = prevOv;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose, next, prev]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="نمایش عکس"
      /* z-110 — above the grain (z-100) and the grime (z-99): the
         one moment the archive holds a photograph up to the lamp,
         the dust and the vignette stay on the desk below it */
      className="fixed inset-0 z-[110] flex items-center justify-center p-4 md:p-8"
    >
      <button
        type="button"
        aria-label="بستن"
        onClick={onClose}
        className="absolute inset-0 cursor-zoom-out bg-char/90 backdrop-blur-[3px]"
      />
      <div className="anim-rise relative max-w-[92vw] md:max-w-[80vw]">
        {/* isolate — the photo's z-3 must stay inside this card, or
            it would climb the lightbox's own stacking context and
            eat the nav buttons riding the card's edges */}
        <div className="paper-skin paper-tex aged relative isolate max-h-[78vh] overflow-hidden p-2.5 md:p-3">
          {/* z-3 above the card's press-bite (z-2) — media stays clean.
              decoding async: the lightbox opens on the frame, the
              full-resolution decode lands on its own thread instead
              of hitching the open */}
          <img
            src={asset(images[index].src)}
            alt={images[index].alt ?? ""}
            decoding="async"
            className="relative z-[3] max-h-[72vh] w-auto max-w-full select-none object-contain"
            draggable={false}
          />
          <span className="absolute bottom-4 right-4 z-[4] rounded-sm bg-char/70 px-2 py-0.5 font-mono text-sm text-paper md:text-base">
            {faNum(index + 1)} از {faNum(images.length)}
          </span>
        </div>
        <TapeStrip className="absolute -top-3 left-[14%] -rotate-6" />
        {/* RTL: “بعدی” sits on the reading-forward side (left) */}
        <button
          type="button"
          onClick={prev}
          aria-label="قبلی"
          className="press-dip absolute -right-2 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-paper/90 text-ink shadow-[0_3px_14px_rgba(0,0,0,0.45)] transition-colors hover:bg-red hover:text-paper md:-right-6 md:h-14 md:w-14"
        >
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="m9 5 7 7-7 7" />
          </svg>
        </button>
        <button
          type="button"
          onClick={next}
          aria-label="بعدی"
          className="press-dip absolute -left-2 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-paper/90 text-ink shadow-[0_3px_14px_rgba(0,0,0,0.45)] transition-colors hover:bg-red hover:text-paper md:-left-6 md:h-14 md:w-14"
        >
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="m15 5-7 7 7 7" />
          </svg>
        </button>
        <button
          type="button"
          onClick={onClose}
          aria-label="بستن"
          className="press-dip absolute -top-3 -right-2 grid h-11 w-11 place-items-center rounded-full bg-red text-paper shadow-[0_3px_14px_rgba(0,0,0,0.5)] transition-colors hover:bg-ink md:-right-5 md:-top-4"
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden>
            <path d="m6 6 12 12M18 6 6 18" />
          </svg>
        </button>
      </div>
    </div>
  );
}

/* ── download buttons — the archive hands the artifact over ── */
export function DownloadRow({ items }: { items: DownloadItem[] }) {
  const withDesc = items.some((i) => i.desc);
  if (!withDesc) {
    return (
      <div className="flex flex-wrap items-center gap-4 md:gap-5">
        {items.map((item) => (
          <DownloadButton key={item.file} item={item} />
        ))}
      </div>
    );
  }
  /* the long-form list — each artifact on its own paper slip,
     described, with its button */
  return (
    <div className="flex flex-col gap-5">
      {items.map((item, i) => (
        <div key={item.file} className={cn("relative", TILT[i % 4])}>
          <SheetBehind className="inset-x-2 -bottom-1.5 top-2 rotate-[0.8deg]" />
          <div className="paper-skin paper-tex aged torn-y page-shadow relative flex flex-col gap-4 p-4 md:flex-row md:items-center md:justify-between md:gap-8 md:p-5">
            <div className="min-w-0">
              <h4 className="font-display text-lg leading-[1.4] text-ink md:text-xl">
                {item.label}
              </h4>
              {item.desc && (
                <p className="mt-1.5 font-mono text-base leading-[1.8] text-pencil md:text-lg">
                  {item.desc}
                </p>
              )}
              <p dir="ltr" className="mt-2 truncate font-mono text-xs text-pencil/70 md:text-sm">
                {item.file}
              </p>
            </div>
            <DownloadButton item={item} />
          </div>
        </div>
      ))}
    </div>
  );
}

function DownloadButton({ item }: { item: DownloadItem }) {
  return (
    <a
      href={item.src}
      download={item.file}
      className="press-sink paper-skin paper-skin--fine brush group relative inline-flex shrink-0 items-center gap-3 bg-red px-5 py-3 text-paper hover:bg-ink"
    >
      <span className="h-[1.35rem] w-[1.35rem] transition-transform duration-200 group-hover:translate-y-0.5">
        {Ico.download}
      </span>
      <span className="flex flex-col items-start leading-[1.5]">
        <span className="font-display text-lg md:text-xl">{item.label}</span>
        {item.size && (
          <span className="font-mono text-xs text-paper/75 md:text-sm">{item.size}</span>
        )}
      </span>
    </a>
  );
}

/* ── the block grammar — one renderer, every page ────────────── */
export function Blocks({ blocks }: { blocks: Block[] }) {
  return (
    <div className="flex flex-col gap-12 md:gap-16">
      {blocks.map((block, i) => (
        <BlockView key={i} block={block} index={i} />
      ))}
    </div>
  );
}

function MediaTitle({ index, title }: { index: number; title?: string }) {
  if (!title) return null;
  return (
    <div className="mb-4 flex flex-wrap items-baseline justify-between gap-3">
      <h4 className="font-display text-xl leading-[1.35] text-ink md:text-2xl">
        <span className="me-3 font-mono text-sm font-bold text-red md:text-base">
          {faNum(String(index + 1).padStart(2, "0"))}
        </span>
        {title}
      </h4>
    </div>
  );
}

/* توضیحِ ویدیو — the note glued under its own player, clearly
   its own: a penciled slip of paper, taped at a corner, smaller
   than the player but loud about what it belongs to */
function MediaNote({ text }: { text: string }) {
  return (
    <div className="relative mt-5 max-w-3xl">
      <SheetBehind className="inset-x-2 -bottom-1.5 top-2 rotate-[0.9deg]" />
      <div className="paper-skin paper-tex aged torn-y page-shadow relative px-5 py-4 md:px-6 md:py-5">
        <p className="relative font-mono text-base leading-[2] text-pencil md:text-lg">
          <span className="me-2 font-bold text-red">—</span>
          {text}
        </p>
      </div>
      <TapeStrip className="absolute -top-2.5 left-[7%] -rotate-6" />
    </div>
  );
}

function BlockView({ block, index }: { block: Block; index: number }) {
  switch (block.kind) {
    case "aparat":
      return (
        <section className="relative [content-visibility:auto] [contain-intrinsic-size:auto_560px]">
          <MediaTitle index={index} title={block.title} />
          <AparatFrame hash={block.hash} label={block.title} />
          {block.note && <MediaNote text={block.note} />}
        </section>
      );
    case "video":
      return (
        <section className="relative [content-visibility:auto] [contain-intrinsic-size:auto_560px]">
          <MediaTitle index={index} title={block.title} />
          <PaperPlayer src={block.src} file={block.file} label={block.title} />
          {block.note && <MediaNote text={block.note} />}
        </section>
      );
    case "image":
      return (
        <section className="relative mx-auto w-full max-w-3xl [content-visibility:auto] [contain-intrinsic-size:auto_420px]">
          <div className={cn("relative", TILT[index % 4])}>
            <SheetBehind className="inset-x-3 -bottom-2 top-3 rotate-[0.8deg]" />
            <div className="paper-skin paper-tex aged torn-all page-shadow relative p-2.5 md:p-3">
              {/* z-3 above the card's press-bite (z-2) — the photo
                  stays pristine; the caption below stays bitten
                  (text prints through the paper like all text) */}
              <img
                src={asset(block.src)}
                alt={block.alt ?? ""}
                loading="lazy"
                decoding="async"
                draggable={false}
                {...(sizeOf(block.src) ? { width: sizeOf(block.src)![0], height: sizeOf(block.src)![1] } : {})}
                className="relative z-[3] block w-full select-none"
              />
              {block.caption && (
                <p className="px-1 pb-1 pt-3 font-mono text-base leading-[1.9] text-pencil md:text-lg">
                  {block.caption}
                </p>
              )}
            </div>
            {/* z-4 — the tape rides above the z-3 photo, holding the
                print down onto the sheet, exactly as it always did */}
            <TapeStrip className="absolute -top-2.5 left-[12%] z-[4] -rotate-6" />
          </div>
        </section>
      );
    case "gallery":
      return (
        <section className="relative [content-visibility:auto] [contain-intrinsic-size:auto_640px]">
          <GalleryWall images={block.images} />
        </section>
      );
    case "downloads":
      return (
        <section className="relative [content-visibility:auto] [contain-intrinsic-size:auto_320px]">
          <DownloadRow items={block.items} />
        </section>
      );
    case "sub":
      return <SubPacket key={block.id} sub={block} />;
    default:
      return null;
  }
}

/* ── a subsection — its own sheet, stapled and taped, with its
   own description and its own stack of blocks ───────────────── */
function SubPacket({ sub }: { sub: Extract<Block, { kind: "sub" }> }) {
  return (
    <section className="relative [content-visibility:auto] [contain-intrinsic-size:auto_760px]">
      <SheetBehind className="inset-x-4 -bottom-2 top-3 -rotate-[0.8deg]" />
      <Staple className="absolute -top-1 right-[16%] -rotate-3" />
      <div className="paper-skin paper-tex aged torn-all page-shadow relative p-5 md:p-8 lg:p-10">
        <Foxing variant="b" />
        <header className="relative flex flex-wrap items-end justify-between gap-4">
          <div>
            <h3 className="font-display text-[clamp(1.6rem,4vw,2.6rem)] leading-[1.3] text-ink">
              {sub.title}
              <span className="text-red">.</span>
            </h3>
            {sub.year && (
              <p className="mt-2 font-mono text-sm text-pencil md:text-base">{sub.year}</p>
            )}
          </div>
          <div className="rotate-2">
            <StampBadge>پرونده</StampBadge>
          </div>
        </header>
        {sub.description && (
          <p className="relative mt-5 max-w-4xl font-mono text-base leading-[2.05] text-pencil md:text-lg">
            {sub.description}
          </p>
        )}
        {sub.blocks.length > 0 && (
          /* z-3 rides above the sheet's own press-bite (z-2): every
             nested block keeps the bite of ITS OWN card — the
             sheet's tooth over them was a second, redundant bite,
             and it fell on the films and photographs too. the
             sheet still bites its own head, description, margins */
          <div className="relative z-[3] mt-8 md:mt-10">
            <Blocks blocks={sub.blocks} />
          </div>
        )}
      </div>
      <TapeStrip className="absolute -top-2.5 left-[10%] -rotate-3" />
    </section>
  );
}
