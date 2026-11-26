/**
 * ─────────────────────────────────────────────────────────────────
 *  bake-phone — the phone's paper, pre-blended to single textures.
 *
 *  three bakes, all exact math (the same composite the browser
 *  paints today, computed once at build time so a tile-based phone
 *  GPU never pays for it again):
 *
 *  1. type-{color}{,-hard}.webp (384², RGB ×10)
 *     .paper-type today paints three background layers clipped to
 *     the glyphs — the ink, a gray veil, the tooth — with the ink
 *     pressed over the veiled tooth by `overlay` (background-blend).
 *     that is the heaviest text raster path there is: per-glyph
 *     masking of a three-layer blended stack, on every fresh tile,
 *     at DPR 3. the bake folds the whole stack into ONE opaque
 *     texture per (ink color × veil), so the phone paints a single
 *     layer through the same glyph mask:
 *       v = 128·veil + tooth·(1-veil)        (the veil, α-blended)
 *       out = overlay(ink, v)                 (per channel)
 *     colors: paper · ash · pencil · red · ink; veils 0.45 and,
 *     for --hard, 0.1.
 *
 *  2. formation-lines.webp (528², RGB)
 *     .paper-skin::after paints four layers over every card — the
 *     lamp breath, the laid lines (a hair every 6px), the chain
 *     marks (a rule every 44px), the tooth. the lines and the
 *     chain are grid-constant, so they fold into the formation
 *     texture below them: 528 is the smallest multiple of both
 *     6 and 44 (LCM 132) near formation's native 512, so the line
 *     grids tile seamlessly and land on the exact same pixels
 *     (both grids start at the card's own origin). the ::after
 *     keeps only the lamp + the tooth: four layers become two,
 *     on every card, forever.
 *
 *  3. charcoal-screen.webp (512², RGB)
 *     the desk (body) and .char-tex paint charcoal.webp screened
 *     over the charcoal color — a per-tile blend pass. the bake
 *     computes screen(#171210, charcoal) once, and the phone
 *     paints one plain opaque tile.
 *
 *  Run: node scripts/bake-phone.mjs
 * ───────────────────────────────────────────────────────────────── */
import sharp from "sharp";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const HERE = dirname(fileURLToPath(import.meta.url));
const TEX = join(HERE, "..", "public", "textures");

/* ── 1 · the type plates ────────────────────────────────────── */

/* the ink colors, straight off the palette in globals.css.
   ash is the one deliberate drift: the plate bakes the PALE
   parchment ash (.paper-type--ash in globals.css, #d8cfbb) — the
   palette's own #b3a690 read as shadow at small sizes through the
   press; the plate and the live press must stay in lockstep */
const INKS = {
  paper: [234, 227, 210], // #eae3d2
  ash: [216, 207, 187], // #d8cfbb — the pale marginal ash
  pencil: [75, 64, 50], // #4b4032
  red: [208, 32, 42], // #d0202a
  ink: [34, 27, 21], // #221b15
};
/* the veil dial: the default bite, and --hard for display words */
const VEILS = { "": 0.45, "-hard": 0.1 };

const { data: tooth, info: toothInfo } = await sharp(join(TEX, "tooth.webp"))
  .raw()
  .toBuffer({ resolveWithObject: true });
const TW = toothInfo.width;
const TH = toothInfo.height;
const toothAt = (x, y, c) => tooth[(y * TW + x) * toothInfo.channels + c];

const clamp255 = (n) => (n < 0 ? 0 : n > 255 ? 255 : n);

/* one 384² plate per (ink × veil): overlay(ink, veil over tooth) */
for (const [name, ink] of Object.entries(INKS)) {
  for (const [suffix, veil] of Object.entries(VEILS)) {
    const out = Buffer.alloc(TW * TH * 3);
    for (let y = 0; y < TH; y++) {
      for (let x = 0; x < TW; x++) {
        const o = (y * TW + x) * 3;
        for (let c = 0; c < 3; c++) {
          const t = toothAt(x, y, toothInfo.channels === 1 ? 0 : c) / 255;
          /* the veil: mid-gray, α-blended over the tooth */
          const b = (128 / 255) * veil + t * (1 - veil);
          /* the ink pressed through it: overlay, per channel */
          const s = ink[c] / 255;
          const mixed = b <= 0.5 ? 2 * s * b : 1 - 2 * (1 - s) * (1 - b);
          out[o + c] = clamp255(Math.round(mixed * 255));
        }
      }
    }
    const file = join(TEX, `type-${name}${suffix}.webp`);
    const buf = await sharp(out, { raw: { width: TW, height: TH, channels: 3 } })
      .webp({ quality: 86, effort: 6 })
      .toBuffer();
    await sharp(buf).toFile(file);
    console.log(`type-${name}${suffix}.webp  ${TW}×${TH}  ${(buf.length / 1024).toFixed(1)}KB`);
  }
}

/* ── 2 · formation with the lines folded in ──────────────────── */

/* the grids, straight off .paper-skin::after in globals.css:
   laid lines — a 1px hair every 6px, running flat (horizontal);
   chain marks — a 1px rule every 44px (vertical). their alphas
   ride the ::after layer's own opacity (0.72), so the bake folds
   that factor in: 0.03 × 0.72 and 0.045 × 0.72 */
const TILE = 528; // LCM(6, 44) × 4 — nearest step to formation's 512
const LAID = { every: 6, rgb: [88, 72, 52], alpha: 0.03 * 0.72 };
const CHAIN = { every: 44, rgb: [88, 72, 52], alpha: 0.045 * 0.72 };
const PAPER = [234, 227, 210]; // --paper #eae3d2 — formation's backdrop

/* .paper-tex presses the formation over the paper color with
   `overlay` (background-blend-mode: normal, overlay) — the bake
   must replicate that composite pixel-for-pixel, on the resized
   plate (the browser samples first, then blends) */
const overlay = (s, b) =>
  b <= 0.5 ? 2 * s * b : 1 - 2 * (1 - s) * (1 - b);

const formation = await sharp(join(TEX, "formation.webp"))
  .resize(TILE, TILE, { kernel: "lanczos3" })
  .raw()
  .toBuffer({ resolveWithObject: true });
const fData = formation.data;
const fC = formation.info.channels;
const fAt = (x, y, c) => fData[(y * TILE + x) * fC + c];

const lined = Buffer.alloc(TILE * TILE * 3);
for (let y = 0; y < TILE; y++) {
  const laidRow = y % LAID.every === 0;
  for (let x = 0; x < TILE; x++) {
    const o = (y * TILE + x) * 3;
    const chainCol = x % CHAIN.every === 0;
    for (let c = 0; c < 3; c++) {
      /* the mottle, exactly as the card paints it today */
      const s = fAt(x, y, fC === 1 ? 0 : c) / 255;
      const b = PAPER[c] / 255;
      let v = overlay(s, b) * 255;
      /* the lines paint OVER the formation, at their folded alphas —
         the laid hair and the chain rule can share a pixel (both
         grids share an origin), each compositing in turn */
      if (chainCol) v = CHAIN.rgb[c] * CHAIN.alpha + v * (1 - CHAIN.alpha);
      if (laidRow) v = LAID.rgb[c] * LAID.alpha + v * (1 - LAID.alpha);
      lined[o + c] = clamp255(Math.round(v));
    }
  }
}
const flBuf = await sharp(lined, { raw: { width: TILE, height: TILE, channels: 3 } })
  .webp({ quality: 86, effort: 6 })
  .toBuffer();
await sharp(flBuf).toFile(join(TEX, "formation-lines.webp"));
console.log(`formation-lines.webp  ${TILE}×${TILE}  ${(flBuf.length / 1024).toFixed(1)}KB`);

/* ── 3 · the desk, pre-screened ─────────────────────────────── */

const CHAR = [23, 18, 16]; // --char #171210
const charcoal = await sharp(join(TEX, "charcoal.webp"))
  .raw()
  .toBuffer({ resolveWithObject: true });
const cw = charcoal.info.width;
const ch = charcoal.info.height;
const cData = charcoal.data;
const cCh = charcoal.info.channels;

const screened = Buffer.alloc(cw * ch * 3);
for (let i = 0; i < cw * ch; i++) {
  for (let c = 0; c < 3; c++) {
    const a = CHAR[c] / 255;
    const b = cData[i * cCh + (cCh === 1 ? 0 : c)] / 255;
    /* screen: 1 - (1-a)(1-b) */
    screened[i * 3 + c] = clamp255(Math.round((1 - (1 - a) * (1 - b)) * 255));
  }
}
const csBuf = await sharp(screened, { raw: { width: cw, height: ch, channels: 3 } })
  .webp({ quality: 86, effort: 6 })
  .toBuffer();
await sharp(csBuf).toFile(join(TEX, "charcoal-screen.webp"));
console.log(`charcoal-screen.webp  ${cw}×${ch}  ${(csBuf.length / 1024).toFixed(1)}KB`);
