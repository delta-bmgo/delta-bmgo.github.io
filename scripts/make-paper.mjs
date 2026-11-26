/**
 * ─────────────────────────────────────────────────────────────────
 *  make-paper — bakes the three paper textures the site is printed on.
 *
 *  tooth.png     (384²)  the press bite: fine grain, fibers, flecks.
 *                        mean-centered at 0.5 so `overlay` blend is
 *                        optically neutral — it never darkens paper
 *                        nor charcoal, it only bites into whatever it
 *                        is masked onto: fills, letters, icons.
 *  formation.png (512²)  the pulp: soft low-frequency mottle baked
 *                        straight into every paper surface (overlay).
 *  charcoal.png  (512²)  the tabletop: near-black with sparse fiber
 *                        streaks and rare flecks, lifted with
 *                        `screen` so the charcoal keeps its depth.
 *
 *  Everything is synthesized from wrap-around value noise, so all
 *  three tiles are perfectly seamless at any background-size. Zero
 *  dependencies — a hand-rolled grayscale PNG encoder on zlib.
 *  Run: node scripts/make-paper.mjs
 * ─────────────────────────────────────────────────────────────────
 */
import { deflateSync } from "node:zlib";
import { writeFileSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = join(HERE, "..", "public", "textures");

/* ── grayscale PNG encoder (color type 0, 8-bit) ─────────────── */
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? (0xedb88320 ^ (c >>> 1)) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, "ascii");
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crc]);
}

function grayPNG(w, h, px) {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0);
  ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 0; // color type: grayscale
  const raw = Buffer.alloc((w + 1) * h);
  const buf = Buffer.from(px.buffer, px.byteOffset, px.length);
  for (let y = 0; y < h; y++) {
    raw[y * (w + 1)] = 0; // filter: none
    buf.copy(raw, y * (w + 1) + 1, y * w, (y + 1) * w);
  }
  const sig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  return Buffer.concat([
    sig,
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

/* ── seamless value noise, per-axis periods ──────────────────── */
function hash(x, y, s) {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(s, 974634751);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

/** tileable value noise: u,v in [0,1), px/py lattice periods */
function vnoise(u, v, px, py, s) {
  const x = u * px;
  const y = v * py;
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const fx = x - x0;
  const fy = y - y0;
  const sx = fx * fx * (3 - 2 * fx);
  const sy = fy * fy * (3 - 2 * fy);
  const g = (i, j) =>
    hash(((x0 + i) % px + px) % px, ((y0 + j) % py + py) % py, s);
  const a = g(0, 0);
  const b = g(1, 0);
  const c = g(0, 1);
  const d = g(1, 1);
  return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
}

function fbm(u, v, s, f0, oct) {
  let amp = 1;
  let sum = 0;
  let norm = 0;
  let f = f0;
  for (let o = 0; o < oct; o++) {
    sum += amp * vnoise(u, v, f, f, s + o * 131);
    norm += amp;
    amp *= 0.55;
    f *= 2;
  }
  return sum / norm;
}

/** domain-warped fbm — the grain clumps along invisible currents the
 *  way real pulp does, instead of lying in a uniform haze. the warp
 *  fields are themselves tileable, so the result still tiles */
function warpedFbm(u, v, s, f0, oct, warpAmp) {
  const wx = (fbm(u, v, s + 501, 4, 2) - 0.5) * warpAmp;
  const wy = (fbm(u, v, s + 907, 4, 2) - 0.5) * warpAmp;
  return fbm(u + wx, v + wy, s, f0, oct);
}

/** laid-paper fibers: long thin streaks, one axis dominant */
function fibers(u, v, s) {
  const h = vnoise(u, v, 5, 140, s);
  const hr = Math.pow(1 - Math.abs(2 * h - 1), 4);
  const w = vnoise(u, v, 150, 6, s + 77);
  const wr = Math.pow(1 - Math.abs(2 * w - 1), 4) * 0.6;
  return Math.min(1, hr + wr);
}

/* ── normalize: recenter mean, rescale std, clamp ────────────── */
function normalize(px, targetMean, targetStd) {
  let mean = 0;
  for (let i = 0; i < px.length; i++) mean += px[i];
  mean /= px.length;
  let varr = 0;
  for (let i = 0; i < px.length; i++) varr += (px[i] - mean) ** 2;
  const std = Math.sqrt(varr / px.length) || 1;
  const k = targetStd / std;
  for (let i = 0; i < px.length; i++) {
    px[i] = Math.max(0, Math.min(255, Math.round((px[i] - mean) * k + targetMean)));
  }
  return px;
}

function stats(px) {
  let mean = 0;
  for (let i = 0; i < px.length; i++) mean += px[i];
  mean /= px.length;
  let varr = 0;
  let mn = 255;
  let mx = 0;
  for (let i = 0; i < px.length; i++) {
    varr += (px[i] - mean) ** 2;
    mn = Math.min(mn, px[i]);
    mx = Math.max(mx, px[i]);
  }
  return { mean, std: Math.sqrt(varr / px.length), mn, mx };
}

/* ── 1 · the tooth — the press bite ──────────────────────────── */
function makeTooth(size) {
  const px = new Uint8Array(size * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const v = y / size;
      let val =
        0.5 +
        (fbm(u, v, 11, 3, 4) - 0.5) * 0.1 + // formation undertone
        (warpedFbm(u, v, 23, 24, 4, 0.22) - 0.5) * 0.3 + // clumped mid grain
        (fbm(u, v, 37, 100, 3) - 0.5) * 0.36 + // fine grain
        (fibers(u, v, 51) - 0.22) * 0.15 + // laid fibers
        (hash(x, y, 999) - 0.5) * 0.1; // per-pixel dither
      /* three fleck populations: bright chaff, dark specks, fine
         bright dust — the debris real recycled pulp carries */
      const fl = hash(x, y, 777);
      if (fl > 0.9986) val += 0.14;
      else if (fl < 0.0013) val -= 0.12;
      else if (fl > 0.9955 && fl < 0.9973) val += 0.06;
      px[y * size + x] = Math.max(0, Math.min(255, Math.round(val * 255)));
    }
  }
  normalize(px, 128, 40); // mean 0.5, std ~0.157 → overlay-neutral
  return px;
}

/* ── 2 · the formation — soft pulp mottle, aged ────────────── */
function makeFormation(size) {
  const px = new Uint8Array(size * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const v = y / size;
      const val =
        0.5 +
        (fbm(u, v, 5, 3, 5) - 0.5) * 0.6 + // the pulp clouds
        (fibers(u, v, 91) - 0.2) * 0.12 + // faint fiber drift
        // rare broad thin-spots — where the pulp ran thin, the sheet
        // aged darker; and rarer still, a bleach-bright patch
        -Math.max(0, vnoise(u, v, 3, 2, 202) - 0.6) * 0.5 +
        Math.max(0, vnoise(u, v, 4, 3, 303) - 0.68) * 0.3;
      px[y * size + x] = Math.max(0, Math.min(255, Math.round(val * 255)));
    }
  }
  normalize(px, 128, 23); // mean 0.5, std ~0.09 → gentle mottle
  return px;
}

/* ── 3 · the charcoal — dark tooth for the tabletop ──────────── */
function makeCharcoal(size) {
  const px = new Uint8Array(size * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const v = y / size;
      let val =
        0.018 +
        Math.max(0, fbm(u, v, 13, 4, 4) - 0.42) * 0.16 + // faint clouds
        fibers(u, v, 33) * 0.13 + // fiber streaks
        Math.max(0, fbm(u, v, 41, 40, 3) - 0.55) * 0.14 + // sparse grain
        Math.max(0, fbm(u, v, 7, 3, 5) - 0.58) * 0.06 + // broad waxed sheen
        (hash(x, y, 555) - 0.5) * 0.012; // micro dither
      const sp = hash(x, y, 333);
      if (sp > 0.9994) val += 0.14; // rare bright fleck
      px[y * size + x] = Math.max(0, Math.min(255, Math.round(val * 255)));
    }
  }
  // no recentering: designed dark, lifted by `screen`.
  // scale the whole plate down until it only *whispers* on the desk
  // — screen-add of ~0.03 mean, fibers peaking near 0.11.
  let mean = 0;
  for (let i = 0; i < px.length; i++) mean += px[i];
  mean /= px.length;
  const k = 8 / mean; // target mean ≈ 8/255 ≈ 0.031
  for (let i = 0; i < px.length; i++) px[i] = Math.round(px[i] * k);
  return px;
}

/* ── bake ────────────────────────────────────────────────────── */
mkdirSync(OUT, { recursive: true });

const jobs = [
  { name: "tooth.png", size: 384, make: makeTooth },
  { name: "formation.png", size: 512, make: makeFormation },
  { name: "charcoal.png", size: 512, make: makeCharcoal },
];

for (const job of jobs) {
  const px = job.make(job.size);
  const png = grayPNG(job.size, job.size, px);
  const path = join(OUT, job.name);
  writeFileSync(path, png);
  const s = stats(px);
  console.log(
    `${job.name}  ${job.size}×${job.size}  ${(png.length / 1024).toFixed(1)} KB  ` +
      `mean ${(s.mean / 255).toFixed(3)}  std ${(s.std / 255).toFixed(3)}  ` +
      `range [${(s.mn / 255).toFixed(2)}..${(s.mx / 255).toFixed(2)}]`
  );
}
console.log("baked → public/textures/");
