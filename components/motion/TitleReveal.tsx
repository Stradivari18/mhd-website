"use client";

import { usePathname } from "next/navigation";
import { gsap, useGSAP, SplitText } from "@/lib/gsap";

/* ==========================================================================
   Titels die regel per regel uit een masker omhoog schuiven.

   Gebruik: zet `data-title-reveal` op een titel (h1/h2). De rest gaat vanzelf,
   op elke pagina. Titels in het eerste scherm spelen na de intro.
   - Zonder JavaScript of bij "minder beweging": gewoon zichtbaar (app/motion.css).
   - Bij een andere schermbreedte worden de regels opnieuw verdeeld, zonder
     dat de animatie opnieuw speelt.
   ========================================================================== */

/** Pas hier aan. Tijden in seconden. */
export const TITLE = {
  START: "top 88%", // wanneer: bovenkant titel op 88% van het scherm
  FROM_Y: 110, // regel start zoveel % van zijn hoogte lager (onder het masker)
  DURATION: 1.1,
  STAGGER: 0.1,
  EASE: "power4.out",
  DELAY_AFTER_INTRO: 0.25,
};

export function TitleReveal() {
  const pathname = usePathname();

  useGSAP(
    () => {
      const titles = Array.from(document.querySelectorAll<HTMLElement>("[data-title-reveal]"));
      if (!titles.length) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        titles.forEach((t) => t.classList.add("is-split"));
        return;
      }

      const html = document.documentElement;
      const introBusy = () =>
        html.classList.contains("intro-pending") && !(window as Window & { __mhdIntroDone?: boolean }).__mhdIntroDone;

      const splits: SplitText[] = [];
      let cancelled = false;

      const setup = () => {
        if (cancelled) return;
        titles.forEach((el) => {
          let played = false;
          const split = SplitText.create(el, {
            type: "lines",
            mask: "lines",
            linesClass: "tl-line",
            autoSplit: true,
            onSplit(self: SplitText) {
              el.classList.add("is-split");
              if (played) return; // na een herschikking: gewoon zichtbaar laten
              return gsap.from(self.lines, {
                yPercent: TITLE.FROM_Y,
                duration: TITLE.DURATION,
                stagger: TITLE.STAGGER,
                ease: TITLE.EASE,
                delay: el.getBoundingClientRect().top < window.innerHeight ? TITLE.DELAY_AFTER_INTRO : 0,
                scrollTrigger: { trigger: el, start: TITLE.START, once: true },
                onStart: () => {
                  played = true;
                },
              });
            },
          });
          splits.push(split);
        });
      };

      // Pas splitsen als het lettertype geladen is (anders kloppen de regels niet)
      // en de intro weg is (anders speelt de titel onder het paneel).
      const go = () => document.fonts.ready.then(setup);
      if (introBusy()) window.addEventListener("mhd:intro-done", go, { once: true });
      else go();

      return () => {
        cancelled = true;
        window.removeEventListener("mhd:intro-done", go);
        splits.forEach((s) => s.revert());
        titles.forEach((t) => t.classList.remove("is-split"));
      };
    },
    { dependencies: [pathname], revertOnUpdate: true },
  );

  return null;
}
