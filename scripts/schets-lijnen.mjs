/**
 * Maakt de lichte versie van de schets voor stap 01 op de Over ons-pagina.
 *
 *   Bron:  public/images/over-ons-schets/schets-bar-lijnen.png  (transparant, enkel lijnen; blijft staan)
 *   Uit:   public/images/over-ons-schets/schets-bar-lijnen.webp
 *
 * De schets wordt enkel als CSS-masker gebruikt (zie app/motion.css → .sketch-step):
 * alleen de transparantie telt, de kleur komt uit CSS. Daarom maken we alle pixels
 * egaal grafiet en bewaren we de alfa; dat comprimeert veel beter.
 *
 * Gebruik: npm run images:schets   (draait ook mee vóór `npm run build`)
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1")), "..");
const DIR = path.join(ROOT, "public", "images", "over-ons-schets");
const SRC = path.join(DIR, "schets-bar-lijnen.png");
const OUT = path.join(DIR, "schets-bar-lijnen.webp");
const WIDTH = 1000; // genoeg voor ±450 css-px breed op een retinascherm

if (!fs.existsSync(SRC)) {
  console.log("Geen schets-bar-lijnen.png gevonden — overgeslagen.");
  process.exit(0);
}
if (fs.existsSync(OUT) && fs.statSync(OUT).mtimeMs > fs.statSync(SRC).mtimeMs && !process.argv.includes("--force")) {
  console.log("Schets al up-to-date.");
  process.exit(0);
}

const alpha = await sharp(SRC).resize({ width: WIDTH }).extractChannel(3).toBuffer();
const { width, height } = await sharp(alpha).metadata();
await sharp({ create: { width, height, channels: 3, background: "#2b2722" } })
  .joinChannel(alpha)
  .webp({ quality: 80, alphaQuality: 60, effort: 6 })
  .toFile(OUT);

console.log(`Schets klaar — ${Math.round(fs.statSync(OUT).size / 1024)} KB (${width}×${height}).`);
