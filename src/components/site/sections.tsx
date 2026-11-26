"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { cn } from "@/lib/utils";
import {
  faNum,
  site,
  asset,
  type Section,
  type ContactChannel,
} from "@/config/site";
import {
  ArrowRight,
  InkBlot,
  PaperClip,
  StampBadge,
  StickyNote,
  TapeStrip,
  SheetBehind,
  Staple,
  WaxSeal,
  Foxing,
} from "./effects";
import { Blocks } from "./media";

/* css-animation timing — delays as custom props (see the
   .anim-* utilities in globals.css); these play from first paint,
   even before hydration */
const anim = (delay: string, dur?: string) =>
  ({ "--anim-delay": delay, ...(dur && { "--anim-dur": dur }) }) as CSSProperties;

const TILT = ["-rotate-[0.8deg]", "rotate-[0.6deg]", "-rotate-[0.5deg]", "rotate-[0.9deg]"];

/* ── shared department header ───────────────────────────────── */
function SectionHead({
  dept,
  title,
  blurb,
  onHome,
}: {
  dept: string;
  title: string;
  blurb: string;
  onHome: () => void;
}) {
  return (
    <div className="shell-max px-4 pt-6 md:px-10 md:pt-10">
      <button
        type="button"
        onClick={onHome}
        className="press-dip paper-type paper-type--ash group relative mb-6 inline-flex min-h-11 items-center gap-2 py-2 font-mono text-sm hover:[--ink-fill:var(--red)] md:mb-8 md:text-base"
      >
        <ArrowRight className="press-lunge--back h-4 w-6 rotate-180 transition-transform duration-200 group-hover:translate-x-1" />
        فهرست
      </button>
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p
            className="anim-rise paper-type paper-type--ash font-mono text-sm md:text-base"
            style={anim("0s", "0.4s")}
          >
            {dept}
          </p>
          <div
            className="anim-settle relative mt-3 inline-block"
            style={
              {
                ...anim("0.06s", "0.5s"),
                "--settle-from": "-1.8deg",
                "--settle-to": "-0.6deg",
                "--settle-y": "16px",
              } as CSSProperties
            }
          >
            <SheetBehind className="inset-x-2 -bottom-1.5 top-2 rotate-[0.8deg]" />
            <div className="paper-skin paper-tex aged torn-y page-shadow relative px-6 py-3 md:px-8">
              <h2 className="font-display text-[clamp(2.2rem,7vw,4.8rem)] leading-[1.25] text-ink">
                {title}
                <span className="text-red">.</span>
              </h2>
              <TapeStrip className="absolute -top-2.5 left-[16%] -rotate-3" />
            </div>
          </div>
        </div>
        <p
          className="anim-fade paper-type paper-type--ash max-w-sm font-mono text-sm leading-relaxed md:text-base"
          style={anim("0.25s", "0.4s")}
        >
          {blurb}
        </p>
      </div>
    </div>
  );
}

/* ── counting a section's media — the card's manifest chips ── */
function useManifest(section: Section) {
  return useMemo(() => {
    let videos = 0;
    let photos = 0;
    let downloads = 0;
    const walk = (blocks: Section["blocks"]) => {
      for (const b of blocks) {
        if (b.kind === "aparat" || b.kind === "video") videos++;
        else if (b.kind === "gallery") photos += b.images.length;
        else if (b.kind === "image") photos++;
        else if (b.kind === "downloads") downloads += b.items.length;
        else if (b.kind === "sub") walk(b.blocks);
      }
    };
    walk(section.blocks);
    return { videos, photos, downloads };
  }, [section]);
}

/* ── a section's card on the shelf ───────────────────────────── */
function SectionCard({
  section,
  index,
  onOpen,
}: {
  section: Section;
  index: number;
  onOpen: () => void;
}) {
  const { videos, photos, downloads } = useManifest(section);
  return (
    <button
      type="button"
      onClick={onOpen}
      className="anim-rise group relative block w-full text-start"
      style={anim(`${index * 0.06}s`, "0.45s")}
    >
      <SheetBehind className="inset-x-2 -bottom-1.5 top-2.5 -rotate-[0.6deg]" />
      <div className="paper-lift paper-skin paper-tex aged torn-all relative flex flex-col">
        <div className="flex items-center justify-between border-b border-ink/15 px-4 py-2 font-mono text-sm">
          <span className="text-pencil">پرونده {faNum(String(index + 1).padStart(3, "0"))}</span>
          {section.year && <span className="font-bold text-red">{section.year}</span>}
        </div>
        {/* the manifest — what the folder holds */}
        <div className="flex min-h-[5.5rem] flex-wrap content-center items-center gap-2.5 border-b border-ink/10 px-4 py-3 md:gap-3 md:px-5">
          {videos > 0 && <Chip>{faNum(videos)} ویدیو</Chip>}
          {photos > 0 && <Chip>{faNum(photos)} عکس</Chip>}
          {downloads > 0 && <Chip>{faNum(downloads)} دانلود</Chip>}
          <span aria-hidden className="ms-auto font-display text-4xl leading-none text-ink/[0.07] md:text-5xl">
            {faNum(String(index + 1).padStart(2, "0"))}
          </span>
        </div>
        <div className="flex items-start justify-between gap-4 p-4 md:p-5">
          <div>
            <h3 className="font-display text-xl leading-[1.35] text-ink transition-colors duration-150 group-hover:text-red md:text-2xl">
              {section.title}
            </h3>
            <p className="mt-2 font-mono text-base leading-relaxed text-pencil md:text-lg">
              {section.blurb}
            </p>
          </div>
          <ArrowRight className="press-lunge mt-1 w-7 shrink-0 transition-transform duration-200 group-hover:-translate-y-1 group-hover:-translate-x-1" />
        </div>
      </div>
      <TapeStrip className="absolute -top-2.5 left-[10%] -rotate-6" />
    </button>
  );
}

function Chip({ children }: { children: React.ReactNode }) {
  return (
    <span className="stamp-badge !text-sm md:!text-base">{children}</span>
  );
}

/* ── an open folder — the section's own page ─────────────────── */
function SectionPage({
  section,
  deptLabel,
  backLabel,
  onBack,
}: {
  section: Section;
  deptLabel: string;
  backLabel: string;
  onBack: () => void;
}) {
  return (
    <div className="shell-max px-4 pb-16 pt-6 md:px-10 md:pt-10">
      <button
        type="button"
        onClick={onBack}
        className="press-dip paper-type paper-type--ash group relative inline-flex min-h-11 items-center gap-2 py-2 font-mono text-sm hover:[--ink-fill:var(--red)] md:text-base"
      >
        <ArrowRight className="press-lunge--back h-4 w-6 rotate-180 transition-transform duration-200 group-hover:translate-x-1" />
        بازگشت به {backLabel}
      </button>

      {/* the folder's tab — its shelf, its name */}
      <div className="mt-4 md:mt-6">
        <p
          className="anim-rise paper-type paper-type--ash font-mono text-sm md:text-base"
          style={anim("0s", "0.4s")}
        >
          {deptLabel}
        </p>
        <div
          className="anim-settle relative mt-3 inline-block"
          style={
            {
              ...anim("0.06s", "0.5s"),
              "--settle-from": "-1.6deg",
              "--settle-to": "-0.5deg",
              "--settle-y": "16px",
            } as CSSProperties
          }
        >
          <SheetBehind className="inset-x-2 -bottom-1.5 top-2 rotate-[0.8deg]" />
          <div className="paper-skin paper-tex aged torn-y page-shadow relative flex flex-wrap items-center gap-x-5 gap-y-1 px-6 py-3 md:px-8">
            <h2 className="font-display text-[clamp(2rem,6.5vw,4.2rem)] leading-[1.25] text-ink">
              {section.title}
              <span className="text-red">.</span>
            </h2>
            {section.year && (
              <span className="rotate-2">
                <StampBadge>{section.year}</StampBadge>
              </span>
            )}
          </div>
          <TapeStrip className="absolute -top-2.5 left-[14%] -rotate-3" />
        </div>
      </div>

      {/* the hero description — the first page of the folder,
          large and plain and clean */}
      {section.description && (
        <div
          className="anim-fade mt-8 md:mt-10"
          style={anim("0.18s", "0.45s")}
        >
          <div className="relative max-w-4xl">
            <SheetBehind className="inset-x-3 -bottom-2 top-3 rotate-[0.7deg]" />
            <div className="ledger-rule paper-skin paper-tex aged torn-y page-shadow relative px-5 py-6 [--rule-inset:12px] md:px-9 md:py-8">
              <Foxing variant="c" />
              <p className="relative font-sans text-[1.05rem] leading-[2.3] text-ink md:text-[1.3rem] md:leading-[2.2]">
                <span aria-hidden className="me-2 inline-block h-3 w-3 rounded-full bg-red align-middle [box-shadow:0_0_0_3px_rgba(208,32,42,0.25)]" />
                {section.description}
              </p>
            </div>
            <PaperClip className="absolute -top-6 start-[10%] h-14 w-auto -rotate-3" />
          </div>
        </div>
      )}

      {/* the folder's contents */}
      <div className="mt-10 md:mt-14">
        <Blocks blocks={section.blocks} />
      </div>
    </div>
  );
}

/* ── ۰۱ · پروژه‌ها ─────────────────────────────────────────── */

export function ProjectsPanel({ onHome }: { onHome: () => void }) {
  const [active, setActive] = useState(site.projectTypes[0]?.id ?? "animation");
  const [openId, setOpenId] = useState<string | null>(null);

  const type = site.projectTypes.find((t) => t.id === active) ?? site.projectTypes[0];
  const sections = site.sections.filter((s) => s.typeId === active);
  const openSection = openId ? site.sections.find((s) => s.id === openId) : null;

  const backToList = useCallback(() => setOpenId(null), []);

  /* shelf tabs walk the keyboard: ← and → move between shelves
     (RTL: left is forward), selection follows focus */
  const onTabsKey = (e: React.KeyboardEvent) => {
    const keys = site.projectTypes;
    const idx = keys.findIndex((t) => t.id === active);
    let next = -1;
    if (e.key === "ArrowLeft") next = (idx + 1) % keys.length;
    else if (e.key === "ArrowRight") next = (idx - 1 + keys.length) % keys.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = keys.length - 1;
    if (next < 0) return;
    e.preventDefault();
    setActive(keys[next].id);
    document.getElementById(`shelf-tab-${keys[next].id}`)?.focus();
  };

  if (openSection) {
    return (
      <section className="relative flex flex-1 flex-col" aria-label="نمونه کارها">
        <SectionPage
          key={openSection.id}
          section={openSection}
          deptLabel={`بخش ۰۱ — قفسه‌ی ${type?.label ?? ""}`}
          backLabel="قفسه‌ها"
          onBack={backToList}
        />
      </section>
    );
  }

  return (
    <section className="relative flex flex-1 flex-col" aria-label="نمونه کارها">
      <SectionHead
        dept="بخش ۰۱ — آثار منتخب"
        title="نمونه کارها"
        blurb="مرتب بر اساس نوع. قفسه را انتخاب کن، پرونده را باز کن."
        onHome={onHome}
      />

      <div
        className="shell-max mt-8 flex flex-wrap items-center gap-3 px-4 md:mt-10 md:px-10"
        role="tablist"
        aria-label="انواع پروژه"
        onKeyDown={onTabsKey}
      >
        {site.projectTypes.map((t, i) => (
          <button
            key={t.id}
            role="tab"
            id={`shelf-tab-${t.id}`}
            aria-selected={active === t.id}
            aria-controls="project-shelf"
            onClick={() => setActive(t.id)}
            type="button"
            style={{ rotate: `${[-1.5, 1, -0.5, 1.5, -1][i % 5]}deg` }}
            className={cn(
              "press-sink paper-skin paper-skin--fine relative inline-flex min-h-11 items-center border-2 px-4 py-2 font-mono text-sm md:text-base",
              active === t.id
                ? "border-red bg-red text-paper"
                : "paper-tex border-ink/25 text-ink hover:border-red hover:text-red"
            )}
          >
            {t.label} ({faNum(site.sections.filter((p) => p.typeId === t.id).length)})
          </button>
        ))}
        <span className="paper-type paper-type--ash ms-auto hidden font-mono text-sm md:block">
          قفسه {type?.shelf} — {faNum(sections.length)} پرونده
        </span>
      </div>

      <div
        id="project-shelf"
        role="tabpanel"
        aria-labelledby={`shelf-tab-${active}`}
        className="shell-max mt-8 flex-1 px-4 pb-12 md:px-10"
      >
        <div
          key={active}
          className="view-swap grid gap-8 [content-visibility:auto] [contain-intrinsic-size:auto_540px] md:grid-cols-2 xl:grid-cols-3"
        >
          {sections.map((s, i) => (
            <SectionCard
              key={s.id}
              section={s}
              index={i}
              onOpen={() => setOpenId(s.id)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

/* ── ۰۲ · مهارت‌ها ─────────────────────────────────────────── */

export function SkillsPanel({ onHome }: { onHome: () => void }) {
  const [openId, setOpenId] = useState<string | null>(null);
  const openSection = openId ? site.skills.find((s) => s.id === openId) : null;

  if (openSection) {
    return (
      <section className="relative flex flex-1 flex-col" aria-label="مهارت‌ها">
        <SectionPage
          key={openSection.id}
          section={openSection}
          deptLabel="بخش ۰۲ — برگه‌ی مشخصات"
          backLabel="مهارت‌ها"
          onBack={() => setOpenId(null)}
        />
      </section>
    );
  }

  return (
    <section className="relative flex flex-1 flex-col" aria-label="مهارت‌ها">
      <SectionHead
        dept="بخش ۰۲ — برگه‌ی مشخصات"
        title="مهارت‌ها"
        blurb="چهار پرونده، هر کدام با مدارک و شواهد خودشان."
        onHome={onHome}
      />

      <div className="shell-max mt-8 flex-1 px-4 pb-12 md:mt-12 md:px-10">
        <div className="grid gap-8 md:grid-cols-2 [content-visibility:auto] [contain-intrinsic-size:auto_460px]">
          {site.skills.map((s, i) => (
            <SectionCard
              key={s.id}
              section={s}
              index={i}
              onOpen={() => setOpenId(s.id)}
            />
          ))}
        </div>

        <div
          className="anim-fade mt-10 flex flex-wrap items-center gap-6"
          style={anim("0.4s", "0.4s")}
        >
          <StickyNote className="rotate-1">
            سوگندنامه: سطح‌ها را خودم، با صدای بلند، به خودم گفته‌ام. البته این‌بار با مدرک.
          </StickyNote>
          <p className="paper-type paper-type--ash font-mono text-sm leading-relaxed md:text-base">
            اعتراض به هر سطحی را می‌توان از طریق بخش درباره من ثبت کرد
          </p>
        </div>
      </div>
    </section>
  );
}

/* ── ۰۳ · تماس ─────────────────────────────────────────────── */

/* the age, computed live from the persian calendar — no library,
   just Intl knowing the calendar natively. computed once at the
   first render (an estimate, not a stopwatch); server and client
   agree everywhere but the midnight seam, which the span below
   politely agrees to disagree on */
function persianAgeLabel(): string {
  try {
    const fmt = new Intl.DateTimeFormat("en-u-ca-persian", {
      year: "numeric",
      month: "numeric",
      day: "numeric",
    });
    const parts = Object.fromEntries(
      fmt.formatToParts(new Date()).map((p) => [p.type, p.value])
    );
    const py = Number.parseInt(String(parts.year ?? ""), 10);
    const pm = Number.parseInt(String(parts.month ?? ""), 10);
    const pd = Number.parseInt(String(parts.day ?? ""), 10);
    if (!Number.isFinite(py)) return "";
    const passed =
      pm > site.about.birthMonth ||
      (pm === site.about.birthMonth && pd >= site.about.birthDay);
    const years = py - site.about.birthYear - (passed ? 0 : 1);
    return `حدود ${faNum(years)} ساله`;
  } catch {
    /* Intl is universal; the label simply stays empty */
    return "";
  }
}

/* the copy — clipboard where the context allows, the textarea
   fallback where it doesn't */
async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* fall through to the legacy path */
  }
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    ta.remove();
    return ok;
  } catch {
    return false;
  }
}

/* the platform marks — each app's own official transparent icon,
   served from /public/icons (real brand artwork, not redraws).
   pressed into the paper: the artwork itself drains to black &
   white ink, and the tooth is laid over it through the artwork's
   own alpha (the mask), so the paper's bite lands on the mark and
   nowhere else. the label under each card names the platform for
   screen readers */
function BrandIcon({ name }: { name: string }) {
  return (
    <span
      className="app-icon"
      style={{ "--icon-src": `url("${asset(`/icons/${name}.png`)}")` } as CSSProperties}
    >
      <img
        src={asset(`/icons/${name}.png`)}
        alt=""
        aria-hidden
        loading="lazy"
        decoding="async"
        draggable={false}
        className="app-icon-art"
      />
      <span className="app-icon-press" aria-hidden />
    </span>
  );
}

/* one social channel — a paper card, the platform's real icon
   sitting on it, the label under it. a URL opens the platform;
   an ID copies itself and says so, in Persian */
function ChannelCard({
  channel,
  onCopied,
}: {
  channel: ContactChannel;
  onCopied: (msg: string) => void;
}) {
  const inner = (
    <>
      <div className="app-icon-wrap relative">
        <BrandIcon name={channel.icon} />
        {channel.badge && (
          <span className="paper-type paper-type--red absolute -right-1 -top-1 font-mono text-sm font-bold">
            {channel.badge}
          </span>
        )}
      </div>
      <span className="font-display text-base leading-[1.3] text-ink transition-colors group-hover:text-red md:text-lg">
        {channel.label}
      </span>
      <span dir="ltr" className="w-full truncate font-mono text-xs text-pencil md:text-sm">
        {channel.value}
      </span>
    </>
  );

  if (channel.copy) {
    return (
      <button
        type="button"
        onClick={async () => {
          const ok = await copyText(channel.value);
          onCopied(ok ? "شناسه کپی شد" : "کپی نشد — دستی کپی کنید");
        }}
        className="press-sink paper-skin paper-skin--fine paper-tex aged group relative flex min-h-[9.5rem] flex-col items-center justify-center gap-3 px-3 py-5 text-center"
        title={`کپی ${channel.value}`}
      >
        {inner}
      </button>
    );
  }
  return (
    <a
      href={channel.href}
      target={channel.href?.startsWith("http") ? "_blank" : undefined}
      rel="noreferrer"
      className="press-sink paper-skin paper-skin--fine paper-tex aged group relative flex min-h-[9.5rem] flex-col items-center justify-center gap-3 px-3 py-5 text-center"
    >
      {inner}
    </a>
  );
}

export function ContactPanel({ onHome }: { onHome: () => void }) {
  const [age] = useState(persianAgeLabel);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  /* the credits crawl is a tall composited sheet translating forever —
     a real cost to keep animating while the reader is up in the
     شناسنامه, screens above the finale. the observer holds it still
     whenever the stage is out of sight (with a breath of margin, so
     it never freezes while still peeking on screen); the stage's own
     content-visibility (see .crawl-mask) drops its tiles entirely
     when far away. reduced motion already kills the animation */
  const crawlRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = crawlRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      ([entry]) => el.toggleAttribute("data-offscreen", !entry.isIntersecting),
      { rootMargin: "25% 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, []);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2200);
  }, []);

  const infoRows: [string, React.ReactNode][] = [
    ["نام و نام خانوادگی", site.about.fullName],
    ["نام مستعار", site.about.alias],
    ["جنسیت", site.about.gender],
    [
      "تاریخ تولد",
      <>
        {site.about.birthLabel}
        {age && (
          <span suppressHydrationWarning className="ms-2 whitespace-nowrap text-red">
            ({age})
          </span>
        )}
      </>,
    ],
    ["محل سکونت کنونی", site.about.city],
    ["محل تولد", site.about.birthCity],
    ["تحصیلات", site.about.education],
  ];

  return (
    <section className="relative flex flex-1 flex-col" aria-label="درباره من">
      <SectionHead
        dept="بخش ۰۳ — تیتراژ پایانی"
        title="درباره من"
        blurb="شناسنامه، راه‌های تماس و تیتراژ پایانی."
        onHome={onHome}
      />

      <div className="shell-max mt-8 flex flex-1 flex-col gap-12 px-4 pb-12 md:mt-12 md:px-10 md:gap-16">
        {/* the شناسنامه + the certificate of praise, side by side
            on a wide desk, stacked on a phone */}
        <div className="grid gap-10 lg:grid-cols-2 lg:gap-12">
          <div className="anim-rise relative" style={anim("0s", "0.55s")}>
            <SheetBehind className="inset-x-3 -bottom-2 top-3 -rotate-[0.8deg]" />
            <div className="ledger-rule paper-skin paper-tex aged torn-y page-shadow relative p-5 [--rule-inset:14px] md:p-7">
              <Foxing variant="b" />
              <header className="relative flex items-center justify-between gap-4">
                <h3 className="font-display text-2xl leading-[1.35] text-ink md:text-3xl">
                  شناسنامه<span className="text-red">.</span>
                </h3>
                <span className="rotate-2">
                  <StampBadge>رسمی</StampBadge>
                </span>
              </header>
              <ul className="relative mt-5 flex flex-col gap-4 md:gap-[1.1rem]">
                {infoRows.map(([k, v]) => (
                  <li key={k} className="flex items-baseline gap-3">
                    <span className="shrink-0 font-mono text-sm text-pencil md:text-base">{k}:</span>
                    <span aria-hidden className="mb-1 min-w-6 flex-1 border-b border-dotted border-ink/30" />
                    <span className="max-w-[62%] text-end font-sans text-[0.95rem] font-bold leading-[1.9] text-ink md:text-lg">
                      {v}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
            <PaperClip className="absolute -top-6 start-[9%] h-14 w-auto rotate-2" />
          </div>

          {/* سند تحسین — the glaze, in the big hand: one loud
              sentence, set large and clean, certified */}
          <div className="anim-fade relative" style={anim("0.2s", "0.5s")}>
            <SheetBehind className="inset-x-3 -bottom-2 top-3 rotate-[0.9deg]" />
            <div className="paper-skin paper-tex aged torn-y page-shadow relative flex h-full min-h-[16rem] flex-col p-5 md:min-h-[20rem] md:p-7">
              <Foxing variant="a" />
              <header className="relative flex items-center justify-between gap-4">
                <h3 className="font-display text-2xl leading-[1.35] text-ink md:text-3xl">
                  سندِ تحسین<span className="text-red">.</span>
                </h3>
                <span className="-rotate-2">
                  <StampBadge>تایید شد</StampBadge>
                </span>
              </header>
              <p className="relative my-6 flex flex-1 items-center justify-center text-center font-display text-[1.8rem] leading-[1.8] text-ink md:my-8 md:text-[2.6rem] md:leading-[1.7]">
                {site.about.glaze}
                <span className="text-red">.</span>
              </p>
              <InkBlot
                className="mx-auto h-9 w-14 rotate-[10deg] opacity-60"
                color="var(--red)"
              />
            </div>
            <TapeStrip className="absolute -top-3 left-[12%] -rotate-6" />
          </div>
        </div>

        {/* the channels — a wall of doors */}
        <div className="anim-rise relative" style={anim("0.1s", "0.55s")}>
          <h3 className="paper-type paper-type--ash mb-5 font-mono text-sm md:text-base">
            راه‌های تماس — روی هر کدام که آی‌دی دارد بزنید، کپی می‌شود
          </h3>
          <div className="grid grid-cols-3 gap-3 sm:gap-4 md:grid-cols-5 lg:grid-cols-5">
            {site.contacts.map((c) => (
              <ChannelCard key={c.id} channel={c} onCopied={showToast} />
            ))}
          </div>
        </div>

        {/* the credits crawl — the finale */}
        <div className="relative">
          <SheetBehind className="inset-x-3 -bottom-2 top-3 -rotate-[0.6deg]" />
          <div className="ledger-rule paper-skin paper-tex aged torn-y page-shadow relative h-[420px] [--rule-inset:12px] md:h-[520px]">
            <Foxing variant="b" />
            <div aria-hidden className="ruled absolute inset-0" />
            <div
              ref={crawlRef}
              className="crawl-mask absolute inset-0 overflow-hidden [mask-image:linear-gradient(to_bottom,transparent_0%,black_14%,black_86%,transparent_100%)]"
            >
              <div className="crawl-track flex flex-col">
                {[0, 1].map((dup) => (
                  <div
                    key={dup}
                    aria-hidden={dup === 1}
                    className="flex flex-col items-center gap-6 py-12 text-center"
                  >
                    <p className="font-mono text-base text-pencil md:text-lg">
                      فهرستِ تک‌نفره — تیتراژ پایانی
                    </p>
                    <p className="font-mono text-base text-pencil md:text-lg">با بازی</p>
                    <p className="font-display text-5xl leading-[1.25] text-ink md:text-6xl">
                      {site.name}
                    </p>
                    <p className="font-hand text-2xl leading-[1.9] text-pencil md:text-3xl">
                      در نقش خودش
                    </p>
                    <div aria-hidden className="h-px w-16 bg-ink/25" />
                    <p className="font-mono text-base text-pencil md:text-lg">نوشته، کارگردانی و تدوین:</p>
                    <p className="font-display text-3xl leading-[1.25] text-ink md:text-4xl">
                      {site.name}
                    </p>
                    <p className="font-mono text-base text-pencil md:text-lg">
                      مدیر فیلم‌برداری — باز هم {site.name}
                    </p>
                    <div aria-hidden className="h-px w-16 bg-ink/25" />
                    <p className="font-mono text-base font-bold text-red md:text-lg">تماس</p>
                    {site.contacts.map((c) => (
                      <a
                        key={c.id}
                        href={c.href ?? "#"}
                        onClick={!c.href ? (e) => e.preventDefault() : undefined}
                        target={c.href?.startsWith("http") ? "_blank" : undefined}
                        rel="noreferrer"
                        className="py-1.5 font-mono text-base text-ink underline decoration-red decoration-2 underline-offset-4 transition-colors hover:text-red active:text-red md:text-lg"
                      >
                        {c.label} — {c.value}
                      </a>
                    ))}
                    <p className="font-hand text-2xl leading-[1.9] text-pencil md:text-3xl">
                      صحنه‌ی بعد از تیتراژ نداریم. ببخشید.
                    </p>
                    <p className="paper-type paper-type--red paper-type--hard font-display text-6xl leading-[1.25] md:text-7xl">
                      پایان<span className="paper-type paper-type--ink">.</span>
                    </p>
                    <InkBlot
                      className="mt-4 h-10 w-14 rotate-[8deg] opacity-70"
                      color="var(--red)"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
          <Staple className="absolute -top-1 left-[22%] -rotate-3" />
          <Staple className="absolute -top-1 right-[26%] rotate-2" />
          <TapeStrip className="absolute -top-2.5 left-[14%] -rotate-6" />
          <WaxSeal className="absolute -bottom-5 left-[9%] -rotate-6" />
          <TapeStrip className="absolute -bottom-2 right-[16%] rotate-3" />
        </div>

        {/* the hello — mail, straight to the inbox */}
        <div className="anim-fade flex flex-col items-center gap-4" style={anim("0.35s", "0.45s")}>
          <a
            href="mailto:ccnn5001d@gmail.com"
            className="press-sink paper-skin paper-skin--fine brush group relative inline-flex items-center gap-3 bg-red px-8 py-4 font-display text-xl text-paper hover:bg-ink"
          >
            سلام کن
            <ArrowRight className="press-lunge w-7 transition-transform duration-200 group-hover:-translate-x-1.5" />
          </a>
          <p className="paper-type paper-type--ash font-mono text-sm md:text-base">
            مستقیم به ccnn5001d@gmail.com
          </p>
        </div>
      </div>

      {/* the toast — a slip of confirmation from the copy desk */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-[max(1.5rem,env(safe-area-inset-bottom))] left-1/2 z-[96] -translate-x-1/2"
        >
          <div className="toast-chip paper-skin paper-skin--fine paper-tex aged relative flex items-center gap-3 px-6 py-3.5">
            <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-red" />
            <span className="font-mono text-lg text-ink">{toast}</span>
          </div>
        </div>
      )}
    </section>
  );
}
