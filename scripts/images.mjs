/**
 * Zet de originele projectfoto's om naar geoptimaliseerde, responsive WebP-bestanden.
 *
 *   Bron:   fotos/<project-slug>/<NN>.jpg   (originelen, hoge resolutie)
 *   Uit:    public/images/projecten/<project-slug>/<NN>-<breedte>.webp
 *           content/images.generated.json   (afmetingen + beschikbare breedtes)
 *
 * Projectfoto's krijgen een vaste kleurtint (warm, olijfgroen, zoals "Carport in eiken"):
 * zie scripts/kleurtint.mjs. Mappen in ZONDER_TINT blijven ongewijzigd. Wijzig je de tint,
 * dan worden alle foto's vanzelf opnieuw gemaakt.
 *
 * Gebruik:  npm run images
 * Wordt ook automatisch uitgevoerd vóór `npm run build`. Reeds bestaande bestanden
 * worden overgeslagen; gebruik `npm run images -- --force` om alles opnieuw te maken.
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { LOOK, applyLook } from "./kleurtint.mjs";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1")), "..");
const SRC = path.join(ROOT, "fotos");
const OUT = path.join(ROOT, "public", "images", "projecten");
const MANIFEST = path.join(ROOT, "content", "images.generated.json");
const WIDTHS = [640, 1280, 1920, 2560];
const QUALITY = 78;
/** Mappen zonder kleurtint (geen projectfoto's) */
const ZONDER_TINT = new Set(["over-ons"]);

// Tint gewijzigd sinds de vorige keer? Dan alles opnieuw maken.
const LOOK_STAMP = path.join(OUT, ".kleurtint.json");
const lookJson = JSON.stringify(LOOK);
const lookChanged = !fs.existsSync(LOOK_STAMP) || fs.readFileSync(LOOK_STAMP, "utf8") !== lookJson;
const force = process.argv.includes("--force") || lookChanged;

/** Verkleint (en kleurt) één foto naar WebP */
async function render(file, width, tint, target) {
  const img = sharp(file).rotate().resize({ width });
  if (!tint) return img.webp({ quality: QUALITY, effort: 5 }).toFile(target);
  const { data, info } = await img.removeAlpha().raw().toBuffer({ resolveWithObject: true });
  applyLook(data, info.channels);
  // Enkel de afmetingen doorgeven: info.premultiplied=true (bij PNG's met transparantie)
  // laat sharp anders rood en groen "delen door" blauw, met een felgeel beeld als gevolg.
  const raw = { width: info.width, height: info.height, channels: info.channels };
  return sharp(data, { raw }).webp({ quality: QUALITY, effort: 5 }).toFile(target);
}

const manifest = fs.existsSync(MANIFEST) ? JSON.parse(fs.readFileSync(MANIFEST, "utf8")) : {};

if (!fs.existsSync(SRC)) {
  console.log("Geen map 'fotos/' gevonden — bestaande afbeeldingen in public/ worden gebruikt.");
  process.exit(0);
}

let made = 0;
for (const slug of fs.readdirSync(SRC).sort()) {
  const dir = path.join(SRC, slug);
  if (!fs.statSync(dir).isDirectory()) continue;
  const files = fs.readdirSync(dir).filter((f) => /\.(jpe?g|png|webp|avif|tiff?)$/i.test(f)).sort();
  const outDir = path.join(OUT, slug);
  fs.mkdirSync(outDir, { recursive: true });
  manifest[slug] = {};

  for (const file of files) {
    const id = path.parse(file).name;
    const input = sharp(path.join(dir, file)).rotate();
    const meta = await input.metadata();
    const portrait = (meta.orientation ?? 1) >= 5;
    const w = portrait ? meta.height : meta.width;
    const h = portrait ? meta.width : meta.height;
    const widths = WIDTHS.filter((x) => x < w);
    widths.push(Math.min(w, WIDTHS.at(-1)));
    const unique = [...new Set(widths)].sort((a, b) => a - b);

    for (const width of unique) {
      const target = path.join(outDir, `${id}-${width}.webp`);
      if (!force && fs.existsSync(target)) continue;
      await render(path.join(dir, file), width, !ZONDER_TINT.has(slug), target);
      made++;
    }
    manifest[slug][id] = { width: w, height: h, widths: unique };
  }
}

fs.mkdirSync(path.dirname(MANIFEST), { recursive: true });
fs.writeFileSync(MANIFEST, JSON.stringify(manifest, null, 1) + "\n");

// Open Graph-afbeelding (1200×630) op basis van de homepagehero.
const og = path.join(ROOT, "public", "og.jpg");
const ogSrc = path.join(SRC, "residentie-kalk-en-eik", "01.jpg");
if (fs.existsSync(ogSrc) && (force || !fs.existsSync(og))) {
  const { data, info } = await sharp(ogSrc).rotate().resize(1200, 630, { fit: "cover" }).raw().toBuffer({ resolveWithObject: true });
  applyLook(data, info.channels);
  await sharp(data, { raw: { width: info.width, height: info.height, channels: info.channels } }).jpeg({ quality: 82, mozjpeg: true }).toFile(og);
}

fs.writeFileSync(LOOK_STAMP, lookJson);

console.log(`Afbeeldingen klaar — ${made} bestanden aangemaakt.`);
