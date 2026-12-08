"use client";

import { useRef, useState } from "react";
import { gsap, useGSAP, EASE } from "@/lib/gsap";
import { LOGO_PATHS, LOGO_VIEWBOX } from "@/components/Logo";

/* ==========================================================================
   Intro "schuifdeur" — speelt enkel bij het eerste bezoek per sessie.

   Hoe het werkt:
   1. Een inline script in <head> (app/layout.tsx) zet `intro-pending` op <html>
      als de intro moet spelen. CSS (app/motion.css) toont het paneel dan vanaf
      de allereerste paint en blokkeert het scrollen.
   2. Deze component speelt de timeline af en ruimt daarna alles op.
   3. Klaar → class weg, paneel uit de DOM, event `mhd:intro-done`.
   ========================================================================== */

/** Timings in seconden — pas hier aan. Totaal ≈ LOGO_IN + (2 × STAGGER) + HOLD + EXIT. */
const TIMING = {
  LOGO_IN: 0.5, // één letter omhoog + infaden
  STAGGER: 0.08, // vertraging tussen M, H en D
  HOLD: 0.25, // rustmoment voor de deur opengaat
  EXIT: 0.7, // paneel schuift omhoog
};

/** Bewegingen — pas hier aan. */
const MOTION = {
  LETTER_RISE: 8, // px die elke letter omhoog komt (in verhouding tot het kleine logo)
  LOGO_EXTRA_LIFT: "-14vh", // het logo schuift sneller dan het paneel mee omhoog, voor diepte
};

/** Kleuren staan in app/motion.css (.intro-panel en .intro-logo). */

export const INTRO_DONE_EVENT = "mhd:intro-done";

function announceDone() {
  (window as Window & { __mhdIntroDone?: boolean }).__mhdIntroDone = true;
  window.dispatchEvent(new CustomEvent(INTRO_DONE_EVENT));
}

export function IntroOverlay() {
  const [gone, setGone] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const html = document.documentElement;

      // Wordt ingevuld zodra de overslaan-listeners actief zijn. Ze MOETEN weg
      // zodra de intro klaar is: de component blijft gemount (rendert dan null),
      // dus zonder dit zou elke latere klik of Enter/spatie op de site geblokkeerd worden.
      let removeListeners = () => {};

      const finish = () => {
        removeListeners();
        html.classList.remove("intro-pending");
        announceDone();
        setGone(true);
      };

      // Geen intro nodig (tweede pagina, refresh, reduced motion, vangnet al afgegaan)
      if (!html.classList.contains("intro-pending")) {
        finish();
        return;
      }

      // De animatie start: het vangnet uit het head-script is niet meer nodig
      clearTimeout((window as Window & { __mhdIntroFailsafe?: number }).__mhdIntroFailsafe);

      const panel = root.current!.querySelector(".intro-panel");
      const logo = root.current!.querySelector(".intro-logo");
      const letters = root.current!.querySelectorAll(".intro-letter");

      gsap.set(letters, { y: MOTION.LETTER_RISE, opacity: 0 });

      const tl = gsap.timeline({ onComplete: finish });
      tl.to(letters, { y: 0, opacity: 1, duration: TIMING.LOGO_IN, stagger: TIMING.STAGGER, ease: EASE.soft })
        .addLabel("exit", `+=${TIMING.HOLD}`)
        .to(panel, { yPercent: -100, duration: TIMING.EXIT, ease: EASE.door }, "exit")
        .to(logo, { y: MOTION.LOGO_EXTRA_LIFT, duration: TIMING.EXIT * 0.9, ease: EASE.door }, "exit");

      // Overslaan: klik, tik of Escape / Enter / spatie springt naar het einde.
      // De klik waarmee je overslaat wordt opgevangen, zodat hij niet per ongeluk
      // een link onder het paneel opent.
      const swallowClick = (e: MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
      };
      const skip = (e?: Event) => {
        if (e?.type === "pointerdown") {
          window.addEventListener("click", swallowClick, { capture: true, once: true });
          // Komt er geen klik (bv. een veeg), dan mag een latere klik gewoon werken
          window.setTimeout(() => window.removeEventListener("click", swallowClick, { capture: true }), 600);
        }
        tl.progress(1);
      };
      const onKey = (e: KeyboardEvent) => {
        if (e.key === "Escape" || e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          skip();
        }
      };
      window.addEventListener("pointerdown", skip);
      window.addEventListener("keydown", onKey);
      removeListeners = () => {
        window.removeEventListener("pointerdown", skip);
        window.removeEventListener("keydown", onKey);
      };
      return removeListeners;
    },
    { scope: root },
  );

  if (gone) return null;

  return (
    // aria-hidden: onzichtbaar voor schermlezers. Bewust géén `inert`: dan zou een klik
    // door het paneel heen op de pagina eronder terechtkomen. Het paneel bevat niets
    // dat focus kan krijgen, dus de focus kan er niet blijven hangen.
    <div ref={root} className="intro-overlay" aria-hidden="true">
      <div className="intro-panel">
        <div className="intro-logo">
          <svg viewBox={LOGO_VIEWBOX} fill="currentColor" focusable="false">
            {LOGO_PATHS.map((d) => (
              <path key={d} d={d} className="intro-letter" />
            ))}
          </svg>
        </div>
      </div>
    </div>
  );
}
