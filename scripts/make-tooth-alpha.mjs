/**
 * ─────────────────────────────────────────────────────────────────
 *  make-tooth-alpha — bakes the overlay bite into the tooth plate.
 *
 *  tooth-alpha.webp (384², RGBA)  the phone-side press bite.
 *
 *  why — every mix-blend-mode layer is a per-frame render pass on a
 *  tile-based phone GPU: the compositor isolates the layer, composites
 *  its backdrop, blends — every scroll frame. a catalogue page wears
 *  twenty of them at once (the film of grain over the whole screen,
 *  the press bite on every card, foxing, tapes, stamps), and at DPR 3
 *  that is the whole ۱۰fps story. so for hover-less devices the bite
 *  is BAKED: the tooth's mean-centered luminance is folded into alpha
 *  — mid-gray (the optical no-op of `overlay`) becomes fully
 *  transparent, dark specks become black at deviating alpha, bright
 *  chaff becomes white — and the phone paints it plainly, normal
 *  blend, zero compositing passes, and the paper still bites.
 *
 *  the white side is tuned gentler than the black: white paint on
 *  light paper can never brighten the way overlay's multiplicative
 *  lift does (overlay needs only reach ۰٫۰۶۵ of lift where normal
 *  white would need full opacity), and full-opacity white dust over
 *  the ink of the letters would read as chalk, not bite. the dark
 *  side carries the bite — that is where the press reads anyway.
 *
 *  Run: node scripts/make-tooth-alpha.mjs [kBlack] [kWhite]
 *    kBlack  dark-speck alpha per unit of deviation (default 0.62)
 *    kWhite  bright-chaff alpha per unit of deviation (default 0.34)
 * ───────────────────────────────────────────────────────────────── */
import sharp from "sharp";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const HERE = dirname(fileURLToPath(import.meta.url));
const SRC = join(HERE, "..", "public", "textures", "tooth.webp");
const OUT = join(HERE, "..", "public", "textures", "tooth-alpha.webp");

const K_BLACK = Number(process.argv[2] ?? 0.62);
const K_WHITE = Number(process.argv[3] ?? 0.34);

/* read the deployed tooth plate itself — the alpha twin must match
   its sibling pixel-for-pixel, deviation where the tooth deviates */
const { data, info } = await sharp(SRC)
  .greyscale()
  .raw()
  .toBuffer({ resolveWithObject: true });

const { width, height } = info;
const rgba = Buffer.alloc(width * height * 4);

for (let i = 0; i < width * height; i++) {
  const lum = data[i] / 255;
  const d = lum - 0.5; // deviation from overlay-neutral mid-gray
  const o = i * 4;
  if (d < 0) {
    /* a dark speck — black ink dust, alpha proportional to depth */
    rgba[o] = 0;
    rgba[o + 1] = 0;
    rgba[o + 2] = 0;
    rgba[o + 3] = Math.round(Math.min(1, K_BLACK * -d) * 255);
  } else {
    /* bright chaff — white dust, gentler (see the header note) */
    rgba[o] = 255;
    rgba[o + 1] = 255;
    rgba[o + 2] = 255;
    rgba[o + 3] = Math.round(Math.min(1, K_WHITE * d) * 255);
  }
}

await sharp(rgba, { raw: { width, height, channels: 4 } })
  .webp({ lossless: true })
  .toFile(OUT);

/* stats — the mean visible alpha tells how much dust a sheet carries */
let sum = 0;
let n = 0;
for (let i = 0; i < width * height; i++) {
  sum += rgba[i * 4 + 3] / 255;
  if (rgba[i * 4 + 3] > 0) n++;
}
console.log(
  `tooth-alpha.webp  ${width}×${height}  kBlack ${K_BLACK}  kWhite ${K_WHITE}  ` +
    `mean α ${(sum / (width * height)).toFixed(3)}  speckled ${((n / (width * height)) * 100).toFixed(1)}%`
);
