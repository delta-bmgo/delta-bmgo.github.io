"use client";

import { site } from "@/config/site";

/* the whole chrome: one name, one hairline. everything else
   that used to live up here — timecode, rec dot, the desk-lamp
   switch, the little labels — is gone by request */
export function Header({ onHome }: { onHome: () => void }) {
  return (
    /* shell-max keeps the masthead name aligned with the reading
       column on cinema-wide screens */
    <header className="relative z-20 shrink-0">
      <div className="shell-max flex h-14 items-center px-4 md:px-10">
        <button
          type="button"
          onClick={onHome}
          className="press-dip group inline-flex items-center gap-3 py-2.5"
          aria-label="بازگشت به فهرست"
        >
          {/* the bolt — the mark itself, ember-red on the charcoal,
              and big now: it leads the name, not trailing it (the
              name still speaks beside it — alt empty, aria-hidden).
              under a finger the bolt straightens up and leans in —
              a squish of contact, 150ms */}
          <img
            src={site.logo}
            alt=""
            aria-hidden
            width={517}
            height={800}
            draggable={false}
            className="h-10 w-auto -rotate-3 select-none drop-shadow-[0_0_9px_rgba(208,32,42,0.5)] transition-transform duration-150 group-active:rotate-0 group-active:scale-90 md:h-14"
          />
          {/* paper-type, not paper-skin: the tooth is clipped to the
             glyphs — a skin here would show as a noise square on the
             charcoal around the letters */}
          <span className="paper-type paper-type--paper font-display text-2xl leading-none group-hover:[--ink-fill:var(--red)]">
            {site.name}
            <span className="paper-type paper-type--red">.</span>
          </span>
        </button>
      </div>
    </header>
  );
}
