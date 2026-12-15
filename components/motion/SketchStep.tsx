"use client";

import { useEffect, useRef } from "react";
import { BASE_PATH } from "@/lib/basePath";

/* ==========================================================================
   Foto met potloodschets (stap 01 "Ontwerp & digitalisering" op Over ons)

   De schets start rechtsboven OP de foto en loopt over de rand door op de
   achtergrond. Twee lagen met hetzelfde masker (de schets):
     .sketch--out  grafiet, ACHTER de foto  → zichtbaar naast/boven de foto
     .sketch--in   crème, OP de foto, in een container die exact de foto bijsnijdt
   Zo wisselt de lijnkleur precies op de fotorand.

   Animatie (geen scroll-sturing): de foto staat er al; zodra ze voor de helft
   in beeld is, wordt de schets LIJN PER LIJN getekend op een canvas. De volgorde
   waarin elke pixel verschijnt staat in schets-bar-volgorde.webp
   (gemaakt door scripts/schets-lijnen.mjs). Speelt één keer.
   - "Minder beweging": meteen de volledige schets (CSS-masker, geen canvas).
   - Geen JavaScript: idem.
   - Lukt het laden van de tekenvolgorde niet: de schets verschijnt met een zachte
     onthulling van rechtsboven (CSS clip-path).

   Positie, grootte, kleur en opacity: CSS-variabelen in app/motion.css → .sketch-step
   ========================================================================== */

export const SKETCH = {
  /** Maskerversie (schets ineens), gemaakt door scripts/schets-lijnen.mjs */
  SRC: "/images/over-ons-schets/schets-bar-lijnen.webp",
  /** Tekenvolgorde: grijswaarde = moment van tekenen, alfa = schets */
  ORDER_SRC: "/images/over-ons-schets/schets-bar-volgorde.webp",
  /** Afmetingen van beide bestanden (px) */
  WIDTH: 1000,
  HEIGHT: 746,
  /** Duur van het tekenen (ms) */
  DURATION: 4800,
  /** Pauze voor het tekenen start (ms) */
  DELAY: 300,
  /** Start wanneer dit deel van de foto zichtbaar is (0–1) */
  THRESHOLD: 0.5,
  /** Begin het tekenvolgorde-bestand alvast te laden zoveel voor de foto in beeld komt */
  PRELOAD_MARGIN: "800px",
};

type Order = { idx: Uint32Array; start: Uint32Array; alpha: Uint8ClampedArray };

/** Laadt de tekenvolgorde en sorteert alle pixels per tekenmoment (counting sort, 256 stappen). */
async function loadOrder(src: string): Promise<Order> {
  const img = new Image();
  img.decoding = "async";
  img.src = src;
  await img.decode();
  const c = document.createElement("canvas");
  c.width = SKETCH.WIDTH;
  c.height = SKETCH.HEIGHT;
  const ctx = c.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("Geen canvas");
  ctx.drawImage(img, 0, 0, c.width, c.height);
  const d = ctx.getImageData(0, 0, c.width, c.height).data;
  const n = c.width * c.height;
  const count = new Uint32Array(257);
  const alpha = new Uint8ClampedArray(n);
  for (let p = 0; p < n; p++) {
    const a = d[p * 4 + 3];
    if (!a) continue;
    alpha[p] = a;
    count[d[p * 4] + 1]++;
  }
  const start = new Uint32Array(257);
  for (let v = 1; v < 257; v++) start[v] = start[v - 1] + count[v];
  const fill = start.slice(0, 256);
  const idx = new Uint32Array(start[256]);
  for (let p = 0; p < n; p++) if (alpha[p]) idx[fill[d[p * 4]]++] = p;
  return { idx, start, alpha };
}

const easeInOut = (t: number) => 0.5 - 0.5 * Math.cos(Math.PI * t);

export function SketchStep({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const outRef = useRef<HTMLCanvasElement>(null);
  const inRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reveal = () => el.classList.add("is-drawn"); // CSS-terugval
    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !("IntersectionObserver" in window)
    ) {
      reveal();
      return;
    }

    let cancelled = false;
    let raf = 0;
    let timer = 0;
    let order: Order | null = null;
    let failed = false;
    let visible = false;
    let started = false;

    const play = () => {
      if (started || !order || !visible) return;
      started = true;
      const { idx, start, alpha } = order;
      const outCanvas = outRef.current, inCanvas = inRef.current;
      const work = document.createElement("canvas");
      work.width = SKETCH.WIDTH;
      work.height = SKETCH.HEIGHT;
      const wctx = work.getContext("2d");
      const targets = [
        { ctx: outCanvas?.getContext("2d"), color: getComputedStyle(el).getPropertyValue("--sk-out").trim() || "#2b2722" },
        { ctx: inCanvas?.getContext("2d"), color: getComputedStyle(el).getPropertyValue("--sk-in").trim() || "#f2efe9" },
      ];
      if (!wctx || targets.some((t) => !t.ctx)) {
        reveal();
        return;
      }
      const image = wctx.createImageData(SKETCH.WIDTH, SKETCH.HEIGHT);
      const px = image.data;
      let level = -1;
      let t0 = 0;
      const frame = (now: number) => {
        if (cancelled) return;
        if (!t0) t0 = now;
        const p = Math.min(1, (now - t0) / SKETCH.DURATION);
        const target = Math.min(255, Math.floor(easeInOut(p) * 256));
        if (target > level) {
          for (let i = start[level + 1]; i < start[target + 1]; i++) {
            const q = idx[i] * 4;
            px[q] = px[q + 1] = px[q + 2] = 255;
            px[q + 3] = alpha[idx[i]];
          }
          level = target;
          wctx.putImageData(image, 0, 0);
          for (const { ctx, color } of targets) {
            ctx!.globalCompositeOperation = "copy";
            ctx!.drawImage(work, 0, 0);
            ctx!.globalCompositeOperation = "source-in";
            ctx!.fillStyle = color;
            ctx!.fillRect(0, 0, SKETCH.WIDTH, SKETCH.HEIGHT);
          }
        }
        if (p < 1) raf = requestAnimationFrame(frame);
      };
      timer = window.setTimeout(() => (raf = requestAnimationFrame(frame)), SKETCH.DELAY);
    };

    // 1. Tekenvolgorde vroeg laden (ruim voor de foto in beeld komt)
    const preload = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        preload.disconnect();
        loadOrder(`${BASE_PATH}${SKETCH.ORDER_SRC}`)
          .then((o) => {
            if (cancelled) return;
            order = o;
            el.dataset.mode = "lines";
            play();
          })
          .catch(() => {
            failed = true;
            if (visible) reveal();
          });
      },
      { rootMargin: SKETCH.PRELOAD_MARGIN },
    );
    preload.observe(el);

    // 2. Tekenen zodra de foto voor de helft zichtbaar is
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        io.disconnect();
        visible = true;
        if (failed) reveal();
        else play();
      },
      { threshold: SKETCH.THRESHOLD },
    );
    io.observe(el);

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      clearTimeout(timer);
      preload.disconnect();
      io.disconnect();
    };
  }, []);

  return (
    <div
      ref={ref}
      className={`sketch-step ${className}`}
      style={{ "--sk-img": `url("${BASE_PATH}${SKETCH.SRC}")` } as React.CSSProperties}
    >
      <span className="sketch sketch--out" aria-hidden="true">
        <canvas ref={outRef} className="sketch__canvas" width={SKETCH.WIDTH} height={SKETCH.HEIGHT} />
      </span>
      <div className="sketch-step__photo">{children}</div>
      <span className="sketch-step__clip" aria-hidden="true">
        <span className="sketch sketch--in">
          <canvas ref={inRef} className="sketch__canvas" width={SKETCH.WIDTH} height={SKETCH.HEIGHT} />
        </span>
      </span>
    </div>
  );
}
