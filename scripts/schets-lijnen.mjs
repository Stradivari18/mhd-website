/**
 * Maakt de schetsbestanden voor stap 01 op de Over ons-pagina.
 *
 *   Bron:  public/images/over-ons-schets/schets-bar-lijnen.png  (transparant, enkel lijnen; blijft staan)
 *   Uit:   schets-bar-lijnen.webp   — maskerversie (CSS mask-image): de schets ineens, zonder animatie
 *          schets-bar-volgorde.webp — "tekenvolgorde" voor de animatie lijn per lijn:
 *                                     grijswaarde = wanneer een pixel getekend wordt (0 = eerst, 255 = laatst),
 *                                     alfa = de schets zelf
 *
 * Hoe de tekenvolgorde ontstaat: vanuit veel gespreide startpunten "groeien" de lijnen
 * langs hun eigen richting (structuurtensor: langs een lijn is goedkoop, dwars erop duur),
 * zoals een potlood dat trekt. Daarna wordt het tempo gelijkmatig gemaakt.
 * Het resultaat is altijd hetzelfde (vaste random seed).
 *
 * Gebruik: npm run images:schets            (slaat over als alles up-to-date is)
 *          npm run images:schets -- --force (draait ook mee vóór `npm run build`)
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1")), "..");
const DIR = path.join(ROOT, "public", "images", "over-ons-schets");
const SRC = path.join(DIR, "schets-bar-lijnen.png");
const OUT_MASK = path.join(DIR, "schets-bar-lijnen.webp");
const OUT_ORDER = path.join(DIR, "schets-bar-volgorde.webp");

/** Pas hier aan */
const WIDTH = 1000; // genoeg voor ±450 css-px breed op een retinascherm
const SEEDS = 500; // aantal startpunten: minder = langere doorlopende lijnen
const LINE_FOLLOW = 25; // hoe sterk de groei de lijnrichting volgt
const INK = 40; // alfa vanaf wanneer een pixel als "lijn" telt
const RANDOM_SEED = 11;

if (!fs.existsSync(SRC)) {
  console.log("Geen schets-bar-lijnen.png gevonden — overgeslagen.");
  process.exit(0);
}
const fresh = (f) => fs.existsSync(f) && fs.statSync(f).mtimeMs > fs.statSync(SRC).mtimeMs;
if (fresh(OUT_MASK) && fresh(OUT_ORDER) && !process.argv.includes("--force")) {
  console.log("Schets al up-to-date.");
  process.exit(0);
}

const { data: a, info } = await sharp(SRC).resize({ width: WIDTH }).extractChannel(3).raw().toBuffer({ resolveWithObject: true });
const W = info.width, H = info.height, N = W * H;

// 1. Maskerversie: egaal grafiet + alfa (comprimeert veel beter dan het origineel)
await sharp({ create: { width: W, height: H, channels: 3, background: "#2b2722" } })
  .joinChannel(await sharp(a, { raw: { width: W, height: H, channels: 1 } }).png().toBuffer())
  .webp({ quality: 80, alphaQuality: 60, effort: 6 })
  .toFile(OUT_MASK);

// 2. Tekenvolgorde
const boxBlur = (src, r) => {
  const tmp = new Float32Array(N), dst = new Float32Array(N), cl = (v, m) => Math.min(m - 1, Math.max(0, v));
  for (let y = 0; y < H; y++) {
    let s = 0;
    for (let x = -r; x <= r; x++) s += src[y * W + cl(x, W)];
    for (let x = 0; x < W; x++) { tmp[y * W + x] = s / (2 * r + 1); s += src[y * W + cl(x + r + 1, W)] - src[y * W + cl(x - r, W)]; }
  }
  for (let x = 0; x < W; x++) {
    let s = 0;
    for (let y = -r; y <= r; y++) s += tmp[cl(y, H) * W + x];
    for (let y = 0; y < H; y++) { dst[y * W + x] = s / (2 * r + 1); s += tmp[cl(y + r + 1, H) * W + x] - tmp[cl(y - r, H) * W + x]; }
  }
  return dst;
};

// lijnrichting per pixel via de structuurtensor
const f = boxBlur(Float32Array.from(a), 1);
const jxx = new Float32Array(N), jyy = new Float32Array(N), jxy = new Float32Array(N);
for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
  const p = y * W + x;
  const gx = f[p - W + 1] + 2 * f[p + 1] + f[p + W + 1] - (f[p - W - 1] + 2 * f[p - 1] + f[p + W - 1]);
  const gy = f[p + W - 1] + 2 * f[p + W] + f[p + W + 1] - (f[p - W - 1] + 2 * f[p - W] + f[p - W + 1]);
  jxx[p] = gx * gx; jyy[p] = gy * gy; jxy[p] = gx * gy;
}
const sxx = boxBlur(boxBlur(jxx, 3), 3), syy = boxBlur(boxBlur(jyy, 3), 3), sxy = boxBlur(boxBlur(jxy, 3), 3);
const dirx = new Float32Array(N), diry = new Float32Array(N), coh = new Float32Array(N);
for (let p = 0; p < N; p++) {
  const ang = 0.5 * Math.atan2(2 * sxy[p], sxx[p] - syy[p]);
  dirx[p] = -Math.sin(ang); diry[p] = Math.cos(ang);
  const tr = sxx[p] + syy[p], d = Math.sqrt((sxx[p] - syy[p]) ** 2 + 4 * sxy[p] ** 2);
  coh[p] = tr > 1e-6 ? d / tr : 0;
}

let seed = RANDOM_SEED;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const ink = [];
for (let p = 0; p < N; p++) if (a[p] > INK) ink.push(p);

const SPAN = 6000, MAXT = 60000, BASE = 10;
const T = new Int32Array(N).fill(-1);
const buckets = new Map();
const push = (t, p) => { let b = buckets.get(t); if (!b) buckets.set(t, (b = [])); b.push(p); };
const steps = [];
for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (dx || dy) { const l = Math.hypot(dx, dy); steps.push([dx, dy, dx / l, dy / l, l]); }
const grow = () => {
  for (let t = 0; t < MAXT; t++) {
    const b = buckets.get(t);
    if (!b) continue;
    buckets.delete(t);
    for (const p of b) {
      if (T[p] >= 0) continue;
      T[p] = t;
      const x = p % W, y = (p / W) | 0;
      for (const [dx, dy, ux, uy, l] of steps) {
        const X = x + dx, Y = y + dy;
        if (X < 0 || Y < 0 || X >= W || Y >= H) continue;
        const r = Y * W + X;
        if (a[r] <= INK || T[r] >= 0) continue;
        const across = Math.abs(ux * diry[p] - uy * dirx[p]);
        push(t + Math.round(BASE * l * (1 + LINE_FOLLOW * across * coh[p])), r);
      }
    }
  }
};
for (let i = 0; i < SEEDS; i++) push(Math.round((i / SEEDS) * SPAN), ink[(rnd() * ink.length) | 0]);
grow();
for (const p of ink) if (T[p] < 0 && rnd() < 0.03) push(Math.round(rnd() * SPAN), p); // losse eilandjes
grow();
for (const p of ink) if (T[p] < 0) T[p] = Math.round(rnd() * SPAN);

// vage pixels krijgen de tijd van de dichtstbijzijnde lijn
const q = new Int32Array(N);
let h = 0, tt = 0;
for (let p = 0; p < N; p++) if (T[p] >= 0) q[tt++] = p;
while (h < tt) {
  const p = q[h++], x = p % W, y = (p / W) | 0;
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const X = x + dx, Y = y + dy;
    if (X < 0 || Y < 0 || X >= W || Y >= H) continue;
    const r = Y * W + X;
    if (a[r] > 0 && T[r] < 0) { T[r] = T[p]; q[tt++] = r; }
  }
}

// gelijkmatig tempo: rangorde, gewogen met de hoeveelheid "potlood"
const idx = [];
for (let p = 0; p < N; p++) if (a[p]) idx.push(p);
idx.sort((x, y) => T[x] - T[y]);
let total = 0, acc = 0;
for (const p of idx) total += a[p];
const rgba = Buffer.alloc(N * 4);
for (const p of idx) {
  acc += a[p];
  const v = Math.round((acc / total) * 255);
  rgba[p * 4] = rgba[p * 4 + 1] = rgba[p * 4 + 2] = v;
  rgba[p * 4 + 3] = a[p];
}
await sharp(rgba, { raw: { width: W, height: H, channels: 4 } })
  .webp({ quality: 85, alphaQuality: 70, effort: 6 })
  .toFile(OUT_ORDER);

const kb = (file) => Math.round(fs.statSync(file).size / 1024);
console.log(`Schets klaar — masker ${kb(OUT_MASK)} KB, tekenvolgorde ${kb(OUT_ORDER)} KB (${W}×${H}).`);
