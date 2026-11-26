"use client";

import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";
import { site, type ViewId } from "@/config/site";
import {
  ArrowRight,
  InkStamp,
  Marquee,
  PunchHoles,
  StampBadge,
  TapeStrip,
  SheetBehind,
  Foxing,
  InkBlot,
} from "./effects";
/* css-animation timing — delays as custom props (see the
   .anim-* utilities in globals.css); these play from first paint,
   even before hydration */
const anim = (delay: string, dur?: string) =>
  ({ "--anim-delay": delay, ...(dur && { "--anim-dur": dur }) }) as CSSProperties;

const rows: { view: ViewId; num: string; title: string; meta: string }[] = [
  {
    view: "projects",
    num: "۰۱",
    title: "نمونه کارها",
    meta: "۵ قفسه — انیمیشن · تدوین · عکس · موسیقی · وایب کدینگ",
  },
  {
    view: "skills",
    num: "۰۲",
    title: "مهارت‌ها",
    meta: "۴ پرونده — انگلیسی · گیمینگ · هکری · مناظره",
  },
  {
    view: "contact",
    num: "۰۳",
    title: "درباره من",
    meta: "شناسنامه، راه‌های تماس و تیتراژ پایانی",
  },
];

/* ── the desk stands undressed — the charcoal keeps its own quiet;
   the one mark on it is the splash of red ink at the head of
   the page, top-left corner, and it scrolls with the pages (see
   CornerDrop in effects.tsx, mounted once for every view) ── */

export function IndexPanel({ onNavigate }: { onNavigate: (view: ViewId) => void }) {
  return (
    <section className="relative flex flex-1 flex-col" aria-label="فهرست">
      {/* masthead — a strip of paper, titled in red stamp ink */}
      <div className="shell-max flex flex-wrap items-end justify-between gap-8 px-4 pb-6 pt-6 md:px-10 md:pb-8 md:pt-10">
        <div>
          <div
            className="anim-settle relative inline-block"
            style={
              {
                ...anim("0.08s", "0.55s"),
                "--settle-from": "-2deg",
                "--settle-to": "-1deg",
                "--settle-y": "22px",
              } as CSSProperties
            }
          >
            {/* a second sheet in the stack, peeking past the tear */}
            <SheetBehind className="inset-x-2 -bottom-1.5 top-2.5 rotate-[0.9deg]" />
            <div className="paper-skin paper-tex aged torn-y page-shadow relative flex items-center gap-4 px-6 py-4 md:gap-6 md:px-9">
              {/* the brand mark — the bolt, slapped on the folder
                  label like a sticker, and big: the label is the
                  brand's own shelf, the mark leads the title. webp
                  with alpha so the red reads as ink pressed
                  straight onto the strip */}
              <img
                src={site.logo}
                alt=""
                aria-hidden
                width={517}
                height={800}
                draggable={false}
                className="relative h-24 w-auto -rotate-6 select-none drop-shadow-[0_5px_9px_rgba(60,10,10,0.4)] md:h-44"
              />
              <h1 className="paper-type paper-type--red paper-type--hard relative font-display text-[clamp(2.6rem,8vw,6rem)] leading-[1.25]">
                فهرست<span className="paper-type paper-type--ink">*</span>
              </h1>
              {/* the footnote asterisk bled — a small red blot under it */}
              <InkBlot
                className="absolute bottom-1.5 left-5 h-4 w-6 -rotate-12 opacity-50"
                color="var(--red)"
              />
              <TapeStrip className="absolute -top-3 right-[16%] rotate-2" />
            </div>
          </div>
          <p
            className="anim-fade paper-type paper-type--ash mt-3 font-hand text-2xl leading-[1.9] md:text-3xl"
            style={anim("0.35s", "0.45s")}
          >
            اثار و مهارت‌ها و اطلاعات من در بخش‌های پایین هستند.
          </p>
          <p
            className="anim-fade paper-type paper-type--ash mt-2 font-mono text-sm md:text-base"
            style={anim("0.55s", "0.45s")}
          >
            صادر شده در زمستان ۱۴۰۴ · بایگانی شخصی، دست‌نویس
          </p>
        </div>
        {/* no paper-skin wrapper — the stamp is red ink pressed on
           charcoal; a skin here paints a noise square around it */}
        <div
          className="anim-stamp relative hidden shrink-0 md:block"
          style={
            {
              ...anim("0.5s", "0.5s"),
              "--stamp-rot": "0deg",
              "--stamp-from-rot": "-24deg",
              "--stamp-scale": "1.5",
            } as CSSProperties
          }
        >
          <InkStamp />
        </div>
      </div>

      {/* the ticker — a scrolling paper strip */}
      <div className="anim-fade" style={anim("0.4s", "0.4s")}>
        <Marquee items={site.marquee} />
      </div>

      {/* the departments — a list of exhibits */}
      <nav aria-label="بخش‌ها" className="shell-max flex flex-1 flex-col justify-center gap-5 py-8 md:py-10">
        {rows.map((row, i) => (
          <button
            key={row.view}
            className="anim-rise group relative block w-full text-start"
            style={anim(`${0.5 + i * 0.12}s`, "0.55s")}
            onClick={() => onNavigate(row.view)}
            type="button"
            /* paper-lift sits on the strip inside — the button's
              transform belongs to the entrance keyframe (see
              .paper-lift note in globals.css) */
          >
            {/* the sheet beneath each strip — no two sit straight */}
            <SheetBehind
              className={cn(
                "inset-x-3 -bottom-2 top-3",
                ["-rotate-[0.7deg]", "rotate-[0.6deg]", "-rotate-[0.4deg]"][i % 3]
              )}
            />
            <div className="paper-lift paper-skin paper-tex aged torn-y relative">
              {/* aged under the ink — every strip foxes differently */}
              <Foxing variant={( ["a", "b", "c"] as const)[i % 3]} />
              {/* filed in the binder — two punches down the binding edge */}
              <PunchHoles />
              <div className="relative flex items-center justify-between gap-4 px-5 py-4 md:px-8 md:py-6">
                <div className="flex items-baseline gap-4 md:gap-7">
                  <span className="font-display text-lg text-red md:text-xl">{row.num}</span>
                  <span className="font-display text-[clamp(1.7rem,5.5vw,3.5rem)] leading-[1.3] text-ink transition-colors duration-150 group-hover:text-red group-active:text-red">
                    {row.title}
                  </span>
                </div>
                <div className="flex items-center gap-4 md:gap-8">
                  <span className="hidden text-start font-mono text-sm text-pencil md:block md:text-base">
                    {row.meta}
                  </span>
                  {/* باز کن — in the flow, right before the arrow it
                      travels with: a slot of its own, so it can never
                      collide with the arrow (the old absolute corner
                      sat exactly on top of it). desktop only — a
                      finger never hovers, and an invisible slot that
                      still holds its width would eat the title's
                      room on a phone for nothing */}
                  <span className="hidden shrink-0 -rotate-3 opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-active:opacity-100 md:block">
                    <StampBadge>باز کن</StampBadge>
                  </span>
                  <ArrowRight className="press-lunge w-9 shrink-0 transition-transform duration-200 group-hover:-translate-x-2 md:w-12" />
                </div>
              </div>
            </div>
            {/* every strip is taped down by hand — no two alike */}
            <TapeStrip
              className={cn(
                "absolute -top-2.5",
                ["left-[8%] -rotate-6", "left-[15%] rotate-2", "left-[5%] -rotate-2"][i % 3]
              )}
            />
          </button>
        ))}
      </nav>

      {/* the fine print — keyboard hints mean nothing to a phone;
          this row stays text-only */}
      <div className="shell-max px-4 pb-4 md:px-10">
        <p className="paper-type paper-type--ash hidden font-mono text-sm sm:block md:text-base">
          کلیدهای 1 · 2 · 3 بخش‌ها را باز می‌کنند — esc برمی‌گرداند
        </p>
      </div>
    </section>
  );
}
