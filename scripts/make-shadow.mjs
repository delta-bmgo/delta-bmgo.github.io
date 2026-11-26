/**
 * ─────────────────────────────────────────────────────────────────
 *  make-shadow — bakes the intro page's drop-shadow into a webp.
 *
 *  sheet-shadow.webp (1560²)  the torn-all sheet silhouette with the
 *                             exact three shadows .page-shadow used to
 *                             paint live — crisp contact, mid lift,
 *                             broad ambient — pre-blurred at build
 *                             time. the intro's cinema crossfades
 *                             seven of these sheets; a live
 *                             drop-shadow filter chain costs ~250ms
 *                             of tile raster per scene (three blur
 *                             passes × sixteen tiles), the freeze
 *                             before every new page. one stretched
 *                             image blit costs nothing.
 *
 *  geometry — the polygon box is square (1300²) inside a square
 *  canvas (1560², 130px margin), so when the image is stretched to
 *  the .scene-shadow underlay (inset: -10% = 120% of the sheet box
 *  each axis) the polygon lands exactly on the sheet:
 *  (1300/1560) × 1.2 = 1.0.
 *
 *  Run: node scripts/make-shadow.mjs
 * ─────────────────────────────────────────────────────────────────
 */
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import sharp from "sharp";

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = join(HERE, "..", "public", "textures");

/* ── the bake ──────────────────────────────────────────────── */
const POLY = 1300; // the sheet silhouette, square
const MARGIN = 130; // room for the widest blur to breathe
const CANVAS = POLY + MARGIN * 2;

/* the three shadows, straight off the old .page-shadow chain:
   (dy, css-blur-radius, alpha) — css blur radius is 2σ */
const SHADOWS = [
  { dy: 1, sigma: 1, alpha: 0.42 }, // the crisp contact line
  { dy: 7, sigma: 7, alpha: 0.34 }, // the lift
  { dy: 20, sigma: 19, alpha: 0.3 }, // the ambient pool
];

/* ── the silhouette — parsed from the one source of truth ───── */
const css = readFileSync(join(HERE, "..", "src", "app", "globals.css"), "utf8");
const m = css.match(/\.torn-all\s*\{\s*clip-path:\s*polygon\(([^)]+)\)/);
if (!m) throw new Error("torn-all polygon not found in globals.css");

const points = m[1]
  .split(",")
  .map((pair) => pair.trim().split(/\s+/).map(parseFloat))
  .map(([x, y]) => `${(MARGIN + (x / 100) * POLY).toFixed(1)},${(MARGIN + (y / 100) * POLY).toFixed(1)}`)
  .join(" ");

/* ── one svg, three filter groups, painted widest-first ────── */
const filter = (id, { dy, sigma, alpha }) => `
    <filter id="${id}" x="-15%" y="-15%" width="130%" height="130%" color-interpolation-filters="sRGB">
      <feGaussianBlur in="SourceAlpha" stdDeviation="${sigma}"/>
      <feOffset dy="${dy}"/>
      <feComponentTransfer><feFuncA type="linear" slope="${alpha}"/></feComponentTransfer>
    </filter>`;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${CANVAS}" height="${CANVAS}" viewBox="0 0 ${CANVAS} ${CANVAS}">
  <defs>
    <polygon id="sheet" points="${points}" fill="#000"/>
    ${SHADOWS.map((s, i) => filter(`s${i}`, s)).join("\n")}
  </defs>
  ${[...SHADOWS]
    .map((_, i) => SHADOWS.length - 1 - i)
    .map((i) => `<use xlink:href="#sheet" href="#sheet" filter="url(#s${i})"/>`)
    .join("\n  ")}
</svg>`;

const buf = await sharp(Buffer.from(svg))
  .webp({ quality: 80, alphaQuality: 100, effort: 6 })
  .toBuffer();

writeFileSync(join(OUT, "sheet-shadow.webp"), buf);
console.log(`sheet-shadow.webp — ${CANVAS}×${CANVAS}, ${(buf.length / 1024).toFixed(1)}KB`);
