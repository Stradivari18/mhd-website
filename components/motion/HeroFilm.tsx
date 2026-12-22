"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { projectImage } from "@/lib/images";
import { LOGO_PATHS, LOGO_VIEWBOX } from "@/components/Logo";

/* ==========================================================================
   Filmisch hoofdbeeld: enkele foto's met een trage "camerabeweging" die in
   elkaar overvloeien, met het MHD-logo groot in het midden.

   - Shot 1 staat meteen klaar (snelle eerste weergave, ook zonder JavaScript).
   - De film start pas na de intro, pauzeert buiten beeld en bij "minder beweging"
     blijft gewoon shot 1 staan.
   - Het logo verdwijnt bij het scrollen via CSS (.motion-hero-logo in app/motion.css).
   ========================================================================== */

type Shot = {
  slug: string;
  id: string;
  alt: string;
  /** Beeldkader-focus (object-position) */
  focus: string;
  /** Camerabeweging: begin- en eindstand van de foto (scale + verschuiving in %) */
  from: { scale: number; x: number; y: number };
  to: { scale: number; x: number; y: number };
};

/** Pas hier aan: volgorde, beelden en camerabewegingen. */
export const FILM: { SHOT: number; FADE: number; shots: Shot[] } = {
  SHOT: 6.5, // seconden per shot (zonder de overvloei)
  FADE: 1.8, // seconden overvloei tussen twee shots
  shots: [
    {
      slug: "carport-eiken",
      id: "02",
      alt: "Eiken bijgebouw met pannendak naast een witte woning",
      focus: "60% 55%",
      from: { scale: 1.04, x: 1.5, y: 0 },
      to: { scale: 1.16, x: -1.5, y: -1 },
    },
    {
      slug: "carport-eiken",
      id: "01",
      alt: "Zicht onder de eiken dakconstructie van het bijgebouw",
      focus: "50% 45%",
      from: { scale: 1.03, x: 0, y: 0 },
      to: { scale: 1.17, x: 0, y: 1.5 },
    },
    {
      slug: "residentie-kalk-en-eik",
      id: "01",
      alt: "Leefruimte met keuken, eettafel en zithoek, volledig in maatwerk door MHD",
      focus: "38% 50%",
      from: { scale: 1.12, x: 2, y: 0 },
      to: { scale: 1.12, x: -2, y: 0 },
    },
  ],
};

const LOGO = {
  LETTER_RISE: 24, // px die elke letter omhoog komt
  DURATION: 1.1,
  STAGGER: 0.12,
  DELAY: 0.15, // na de intro
};

export function HeroFilm({ className = "" }: { className?: string }) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      const shots = Array.from(el.querySelectorAll<HTMLElement>("[data-shot]"));
      const imgs = shots.map((s) => s.querySelector("img") as HTMLImageElement);
      const letters = el.querySelectorAll<SVGPathElement>(".hero-logo path");
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      const setCamera = (i: number, p: "from" | "to") => {
        const c = FILM.shots[i][p];
        gsap.set(imgs[i], { scale: c.scale, xPercent: c.x, yPercent: c.y });
      };

      // Begintoestand: shot 1 zichtbaar in zijn beginstand, de rest verborgen
      shots.forEach((s, i) => gsap.set(s, { opacity: i === 0 ? 1 : 0, zIndex: i === 0 ? 1 : 0 }));
      setCamera(0, "from");
      if (reduce) return;

      gsap.set(letters, { y: LOGO.LETTER_RISE, opacity: 0 });

      let current = 0;
      let next: gsap.core.Tween | null = null;
      const active = new Set<gsap.core.Animation>();
      const track = <T extends gsap.core.Animation>(a: T) => {
        active.add(a);
        a.eventCallback("onComplete", () => active.delete(a));
        return a;
      };

      const camera = (i: number) => {
        const s = FILM.shots[i];
        setCamera(i, "from");
        track(
          gsap.to(imgs[i], {
            scale: s.to.scale,
            xPercent: s.to.x,
            yPercent: s.to.y,
            duration: FILM.SHOT + FILM.FADE * 2,
            ease: "none",
          }),
        );
      };

      const ready = (img: HTMLImageElement) => img.complete && img.naturalWidth > 0;

      const schedule = () => {
        next = gsap.delayedCall(FILM.SHOT, () => {
          // Volgende shot die al geladen is (anders sla je hem over tot hij klaar is)
          let i = (current + 1) % shots.length;
          while (i !== current && !ready(imgs[i])) i = (i + 1) % shots.length;
          if (i !== current) {
            // Vorige shot blijft eronder liggen tot de nieuwe volledig zichtbaar is
            shots.forEach((sh, k) => gsap.set(sh, { zIndex: k === i ? 2 : k === current ? 1 : 0 }));
            current = i;
            gsap.set(shots[i], { opacity: 0 });
            camera(i);
            track(gsap.to(shots[i], { opacity: 1, duration: FILM.FADE, ease: "power1.inOut" }));
          }
          schedule();
        });
      };

      let started = false;
      const start = () => {
        if (started) return;
        started = true;
        gsap.to(letters, {
          y: 0,
          opacity: 1,
          duration: LOGO.DURATION,
          stagger: LOGO.STAGGER,
          delay: LOGO.DELAY,
          ease: "power3.out",
        });
        camera(0);
        schedule();
      };

      // Pauzeren als het hoofdbeeld uit beeld is (spaart batterij en rekenkracht)
      const io = new IntersectionObserver(([entry]) => {
        if (!started) return;
        const run = entry.isIntersecting;
        active.forEach((a) => (run ? a.resume() : a.pause()));
        if (next) {
          if (run) next.resume();
          else next.pause();
        }
      });
      io.observe(el);

      const introDone = (window as Window & { __mhdIntroDone?: boolean }).__mhdIntroDone;
      if (!document.documentElement.classList.contains("intro-pending") || introDone) start();
      else window.addEventListener("mhd:intro-done", start, { once: true });

      return () => {
        io.disconnect();
        window.removeEventListener("mhd:intro-done", start);
        next?.kill();
        active.forEach((a) => a.kill());
      };
    },
    { scope: root },
  );

  return (
    <div ref={root} className={`hero-film ${className}`}>
      <div className="hero-film__media hero-shade hero-shade--fade motion-hero-media">
        {FILM.shots.map((s, i) => {
          const img = projectImage(s.slug, s.id);
          return (
            <div key={`${s.slug}-${s.id}`} className="hero-film__shot" data-shot>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={img.src}
                srcSet={img.srcSet}
                sizes="100vw"
                width={img.width}
                height={img.height}
                alt={i === 0 ? s.alt : ""}
                aria-hidden={i === 0 ? undefined : true}
                loading="eager"
                decoding={i === 0 ? "sync" : "async"}
                fetchPriority={i === 0 ? "high" : "low"}
                style={{ objectPosition: s.focus }}
              />
            </div>
          );
        })}
      </div>
      <div className="hero-logo-wrap" aria-hidden="true">
        <div className="hero-logo motion-hero-logo">
          <svg viewBox={LOGO_VIEWBOX} fill="currentColor" focusable="false">
            {LOGO_PATHS.map((d) => (
              <path key={d} d={d} />
            ))}
          </svg>
        </div>
      </div>
    </div>
  );
}
