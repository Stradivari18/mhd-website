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

   Animatie (geen scroll-sturing): zodra de foto voor de helft in beeld is,
   "tekent" de schets zich van rechtsboven naar de foto (in grafiet, als op papier),
   daarna verschijnt de render en kleuren de lijnen op de foto naar crème.
   Speelt één keer. Bij "minder beweging" of zonder JavaScript: meteen de eindtoestand.

   Positie, grootte, kleur, opacity en timing: CSS-variabelen in app/motion.css → .sketch-step
   ========================================================================== */

export const SKETCH = {
  /** Lichte maskerversie, gemaakt door scripts/schets-lijnen.mjs */
  SRC: "/images/over-ons-schets/schets-bar-lijnen.webp",
  /** Start wanneer dit deel van de foto zichtbaar is (0–1) */
  THRESHOLD: 0.5,
};

export function SketchStep({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const draw = () => el.classList.add("is-drawn");
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
      draw();
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          draw();
          io.disconnect();
        }
      },
      { threshold: SKETCH.THRESHOLD },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`sketch-step ${className}`}
      style={{ "--sk-img": `url("${BASE_PATH}${SKETCH.SRC}")` } as React.CSSProperties}
    >
      <span className="sketch sketch--out" aria-hidden="true" />
      <div className="sketch-step__photo">{children}</div>
      <span className="sketch-step__clip" aria-hidden="true">
        <span className="sketch sketch--in" />
      </span>
    </div>
  );
}
