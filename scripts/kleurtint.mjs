/**
 * Kleurtint ("look") voor alle projectfoto's, naar het voorbeeld van "Carport in eiken":
 * warm, goudkleurig hout, gedempt olijfgroen, zachte zwarten en rustig contrast.
 *
 * Wordt toegepast door scripts/images.mjs bij het aanmaken van de WebP-bestanden.
 * De originelen in fotos/ blijven onaangeroerd.
 *
 * Werkt in OKLab (L = helderheid, a/b = kleur), zodat helderheid en kleur apart te sturen zijn.
 * Elke stap is hieronder met één getal bij te stellen; 0 = stap uit.
 */

export const LOOK = {
  /** 0–1: hoe sterk de algemene kleurtemperatuur naar die van de carport schuift */
  WARMTE: 0.55,
  /** Doel-kleurtemperatuur (gemiddelde a/b in OKLab van de carportfoto's) */
  DOEL_A: 0.017,
  DOEL_B: 0.040,
  /** 0–1: groen naar olijf draaien */
  OLIJF: 0.6,
  /** 0–1: groen minder fel maken */
  GROEN_DEMPEN: 0.42,
  /** 0–1: blauw (lucht) bleker maken, zoals de grijswitte lucht bij de carport */
  BLAUW_DEMPEN: 0.45,
  /** Algemene verzadiging (1 = ongewijzigd) */
  VERZADIGING: 0.94,
  /** Warme toon in de lichte delen / olijftoon in de schaduwen */
  LICHT_WARM: 0.009,
  SCHADUW_OLIJF: 0.008,
  /** Zachte zwarten: hoeveel de donkerste tinten opgetild worden (0–0.1) */
  ZWART_OPTILLEN: 0.035,
  /** Zacht S-curve-contrast (0 = lineair) */
  CONTRAST: 0.12,
  /** Hoogste lichten iets afronden (0–0.1) */
  WIT_AFRONDEN: 0.02,
};

const toLin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const toSrgb = (c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);
const LUT_LIN = Float32Array.from({ length: 256 }, (_, i) => toLin(i / 255));

function rgbToOklab(r, g, b) {
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}
function oklabToRgb(L, a, b) {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}
const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
const smooth = (e0, e1, x) => {
  const t = clamp01((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
};

/** Gemiddelde kleur (a/b) van de middentonen van een beeld */
export function meanColour(data, channels) {
  let sa = 0, sb = 0, sw = 0;
  for (let i = 0; i < data.length; i += channels * 7) {
    const [L, a, b] = rgbToOklab(LUT_LIN[data[i]], LUT_LIN[data[i + 1]], LUT_LIN[data[i + 2]]);
    const w = smooth(0.15, 0.4, L) * (1 - smooth(0.85, 0.97, L));
    sa += a * w; sb += b * w; sw += w;
  }
  return sw ? [sa / sw, sb / sw] : [0, 0];
}

/**
 * Past de look toe op ruwe RGB(A)-pixels (in place).
 * @param {Buffer} data  ruwe pixels uit sharp (.raw())
 * @param {number} channels 3 of 4
 */
export function applyLook(data, channels, look = LOOK) {
  const [ma, mb] = meanColour(data, channels);
  // rood-as voorzichtig (anders wordt blauw paars), geel-as volledig
  const da = (look.DOEL_A - ma) * look.WARMTE * 0.4;
  const db = (look.DOEL_B - mb) * look.WARMTE;
  const OLIJF_HUE = Math.atan2(0.07, -0.01); // olijf/okergroen
  const cache = new Map();

  for (let i = 0; i < data.length; i += channels) {
    const key = (data[i] << 16) | (data[i + 1] << 8) | data[i + 2];
    let out = cache.get(key);
    if (out === undefined) {
      let [L, a, b] = rgbToOklab(LUT_LIN[data[i]], LUT_LIN[data[i + 1]], LUT_LIN[data[i + 2]]);

      // 1. Kleurtemperatuur richting carport (sterkst in de middentonen)
      const mid = smooth(0.05, 0.35, L) * (1 - 0.5 * smooth(0.8, 1, L));
      a += da * mid;
      b += db * mid;

      // 2. Groen en blauwgroen naar gedempt olijf
      let C = Math.hypot(a, b);
      let h = Math.atan2(b, a);
      if (h < 0) h += 2 * Math.PI; // 0–360°
      const deg = (h * 180) / Math.PI;
      const groen = smooth(95, 125, deg) * (1 - smooth(165, 195, deg)); // groen (water/turkoois blijft)
      if (groen > 0 && C > 0.005) {
        const w = groen * smooth(0.005, 0.03, C);
        h += (OLIJF_HUE - h) * look.OLIJF * w;
        C *= 1 - look.GROEN_DEMPEN * w;
      }
      // blauw: bleker en weg van paars (naar neutraal blauwgrijs)
      const blauw = smooth(225, 245, deg) * (1 - smooth(300, 320, deg));
      if (blauw > 0) {
        const BLAUW_HUE = (240 * Math.PI) / 180;
        h += (BLAUW_HUE - h) * 0.5 * blauw;
        C *= 1 - look.BLAUW_DEMPEN * blauw;
      }
      C *= look.VERZADIGING;
      a = C * Math.cos(h);
      b = C * Math.sin(h);

      // 3. Split-toning: olijf in de schaduwen, warm in de lichten
      const schaduw = 1 - smooth(0.1, 0.5, L);
      const licht = smooth(0.55, 0.95, L);
      a += -0.3 * look.SCHADUW_OLIJF * schaduw + 0.35 * look.LICHT_WARM * licht;
      b += look.SCHADUW_OLIJF * schaduw + look.LICHT_WARM * licht;

      // 4. Toon: zachte zwarten, licht S-contrast, afgeronde lichten
      let t = L;
      t = t + look.CONTRAST * (t - 0.5) * (1 - Math.abs(2 * t - 1)) ; // S-curve rond het midden
      t = look.ZWART_OPTILLEN + t * (1 - look.ZWART_OPTILLEN - look.WIT_AFRONDEN);
      L = clamp01(t);

      const [r, g, bl] = oklabToRgb(L, a, b);
      out =
        (Math.round(clamp01(toSrgb(clamp01(r))) * 255) << 16) |
        (Math.round(clamp01(toSrgb(clamp01(g))) * 255) << 8) |
        Math.round(clamp01(toSrgb(clamp01(bl))) * 255);
      if (cache.size < 2_000_000) cache.set(key, out);
    }
    data[i] = out >> 16;
    data[i + 1] = (out >> 8) & 255;
    data[i + 2] = out & 255;
  }
  return data;
}
