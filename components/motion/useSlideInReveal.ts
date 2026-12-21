"use client";

import type { RefObject } from "react";
import { gsap, useGSAP, ScrollTrigger } from "@/lib/gsap";

/* ==========================================================================
   Slide-in reveal: foto en tekst schuiven elk van hun eigen kant binnen.

   Markup binnen de scope (zie de Expertise-sectie in app/page.tsx):
     [data-slide-reveal]            één blok (foto + tekst); optioneel data-side="left|right"
       [data-slide-media]           kolom rond de foto: krijgt inschuiven + clip-path
         img                        zoom binnenin via de CSS-eigenschap `scale` (--slide-scale)
       [data-slide-item]            tekstelementen, in volgorde (nummer, titel, tekst, link)

   Gedrag:
   - Speelt wanneer de bovenkant van een blok bij het naar beneden scrollen START bereikt.
   - Reset pas als het blok volledig onder het scherm verdwenen is: nooit iets dat
     verdwijnt terwijl je naar boven scrollt, en opnieuw inschuiven bij de volgende keer.
   - Al voorbij gescrold bij het laden (refresh, terugknop): meteen de eindtoestand.
   - Zonder JavaScript of bij "minder beweging": alles gewoon zichtbaar.
   ========================================================================== */

/** Pas hier aan. Tijden in seconden, afstanden in px. */
export const SLIDE = {
  /** Vanaf deze breedte staan foto en tekst naast elkaar (Tailwind `lg`) */
  DESKTOP: "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
  MOBILE: "(max-width: 1023.98px) and (prefers-reduced-motion: no-preference)",

  /** Wanneer het inschuiven start: bovenkant blok op 75% van het scherm */
  START: "top 75%",

  MEDIA_X: 100, // foto schuift zoveel px in vanaf haar kant
  MEDIA_SCALE_FROM: 1.15, // zoom binnenin het kader, naar 1
  MEDIA_DURATION: 1.1,
  MEDIA_DURATION_MOBILE: 1.0,
  MEDIA_EASE: "power4.out",

  TEXT_X: 50, // tekst schuift zoveel px in vanaf de andere kant (desktop)
  TEXT_Y: 30, // tekst komt zoveel px omhoog (mobiel)
  TEXT_DELAY: 0.25, // tekst start zoveel na de foto
  TEXT_STAGGER: 0.1,
  TEXT_DURATION: 0.8,
  TEXT_EASE: "power3.out",

  /** Zo lang wachten we maximaal op een foto die nog laadt, voor we toch inschuiven (ms) */
  IMAGE_WAIT: 800,
};

const CLIP_OPEN = "inset(0% 0% 0% 0%)";

type Mode = "desktop" | "mobile";

function setupBlock(block: HTMLElement, mode: Mode) {
  const media = block.querySelector<HTMLElement>("[data-slide-media]");
  const items = Array.from(block.querySelectorAll<HTMLElement>("[data-slide-item]"));
  if (!media) return;
  const img = media.querySelector<HTMLImageElement>("img");

  // De foto's staan net onder de hero: meteen laden in plaats van "lazy", zodat ze er
  // zijn tegen dat het blok inschuift (anders schuift soms een leeg kader binnen).
  if (img && img.loading === "lazy") img.loading = "eager";

  // Aan welke kant staat de foto? data-side wint, anders meten we het.
  let side = block.dataset.side as "left" | "right" | undefined;
  if (!side) {
    const m = media.getBoundingClientRect();
    const t = items[0]?.getBoundingClientRect();
    side = !t || m.left <= t.left ? "left" : "right";
  }
  const dir = side === "left" ? -1 : 1; // -1: foto komt van links

  const hidden =
    mode === "desktop"
      ? {
          media: { x: dir * SLIDE.MEDIA_X, clipPath: side === "left" ? "inset(0% 100% 0% 0%)" : "inset(0% 0% 0% 100%)" },
          items: { x: -dir * SLIDE.TEXT_X, y: 0, opacity: 0 },
        }
      : {
          media: { x: 0, clipPath: "inset(100% 0% 0% 0%)" },
          items: { x: 0, y: SLIDE.TEXT_Y, opacity: 0 },
        };

  let tl: gsap.core.Timeline | null = null;

  const reset = () => {
    waiting++; // een wachtende start annuleren
    tl?.kill();
    tl = null;
    gsap.set(media, hidden.media);
    if (img) gsap.set(img, { "--slide-scale": SLIDE.MEDIA_SCALE_FROM });
    gsap.set(items, hidden.items);
  };

  const show = () => {
    tl?.kill();
    tl = null;
    gsap.set(media, { x: 0, clipPath: CLIP_OPEN });
    if (img) gsap.set(img, { "--slide-scale": 1 });
    gsap.set(items, { x: 0, y: 0, opacity: 1 });
  };

  let waiting = 0;

  /** Wacht tot de foto geladen én gedecodeerd is (max SLIDE.IMAGE_WAIT), dan pas starten. */
  const play = () => {
    if (img && !(img.complete && img.naturalWidth > 0)) {
      const token = ++waiting;
      const timeout = new Promise((r) => setTimeout(r, SLIDE.IMAGE_WAIT));
      Promise.race([img.decode().catch(() => {}), timeout]).then(() => {
        if (token === waiting) start();
      });
      return;
    }
    start();
  };

  const start = () => {
    tl?.kill();
    const duration = mode === "desktop" ? SLIDE.MEDIA_DURATION : SLIDE.MEDIA_DURATION_MOBILE;
    tl = gsap.timeline();
    tl.to(media, { x: 0, clipPath: CLIP_OPEN, duration, ease: SLIDE.MEDIA_EASE }, 0);
    if (img) tl.to(img, { "--slide-scale": 1, duration, ease: SLIDE.MEDIA_EASE }, 0);
    tl.to(
      items,
      { x: 0, y: 0, opacity: 1, duration: SLIDE.TEXT_DURATION, stagger: SLIDE.TEXT_STAGGER, ease: SLIDE.TEXT_EASE },
      SLIDE.TEXT_DELAY,
    );
  };

  // Begintoestand: al voorbij het startpunt gescrold? Dan meteen zichtbaar.
  const alreadyPast = block.getBoundingClientRect().top < window.innerHeight * 0.75;
  if (alreadyPast) show();
  else reset();

  // A — inschuiven bij het naar beneden scrollen
  ScrollTrigger.create({ trigger: block, start: SLIDE.START, onEnter: play });
  // B — pas terugzetten als het blok volledig onder het scherm verdwenen is
  ScrollTrigger.create({ trigger: block, start: "top bottom", onLeaveBack: reset });
}

/**
 * Activeert de slide-in reveal voor alle `[data-slide-reveal]`-blokken binnen `scope`.
 */
export function useSlideInReveal(scope: RefObject<HTMLElement | null>) {
  useGSAP(
    () => {
      const root = scope.current;
      if (!root) return;
      const blocks = Array.from(root.querySelectorAll<HTMLElement>("[data-slide-reveal]"));
      if (!blocks.length) return;

      const mm = gsap.matchMedia();
      mm.add(SLIDE.DESKTOP, () => blocks.forEach((b) => setupBlock(b, "desktop")));
      mm.add(SLIDE.MOBILE, () => blocks.forEach((b) => setupBlock(b, "mobile")));

      // Triggerposities opnieuw berekenen zodra alles geladen is en na de intro
      // (tijdens de intro is het scrollen geblokkeerd, wat de layout licht verschuift).
      const refresh = () => ScrollTrigger.refresh();
      if (document.readyState !== "complete") window.addEventListener("load", refresh, { once: true });
      window.addEventListener("mhd:intro-done", refresh);

      return () => {
        window.removeEventListener("load", refresh);
        window.removeEventListener("mhd:intro-done", refresh);
        mm.revert();
      };
    },
    { scope },
  );
}
