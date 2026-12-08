"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Arrow } from "./Logo";

export type LightboxImage = { src: string; srcSet: string; alt: string; width: number; height: number };
/** Projectinfo voor de split-weergave (tekst links, foto rechts) */
export type LightboxDetail = { slug: string; number: string; category: string; paragraphs: string[] };
export type LightboxData = {
  title: string;
  label?: string;
  href?: string;
  images: LightboxImage[];
  index: number;
  /** Aanwezig → split-weergave met tekstkolom en #slug in de URL */
  detail?: LightboxDetail;
};

const EVENT = "mhd:lightbox";
const FADE_OUT_MS = 350;

/** Opent de lightbox vanuit eender welk element op de pagina. */
export function openLightbox(data: LightboxData) {
  window.dispatchEvent(new CustomEvent<LightboxData>(EVENT, { detail: data }));
}

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Volledig scherm fotoweergave. Eén exemplaar staat in de layout en luistert naar `openLightbox()`.
 *
 * Twee weergaves:
 * - zonder `detail`: enkel de foto's (projectpagina's, "Geselecteerd project" op de homepage)
 * - met `detail`: projectweergave — tekstkolom links, foto rechts (op gsm/tablet: foto boven,
 *   tekst eronder). Zet #<slug> in de URL, zodat een gedeelde link het project meteen opent
 *   en de terugknop van de browser de weergave sluit.
 *
 * Pijltjes (knoppen, ← →, swipe) wisselen de foto; Esc of × sluit.
 */
export function LightboxHost() {
  const [data, setData] = useState<LightboxData | null>(null);
  const [index, setIndex] = useState(0);
  /** De vorige foto, die uitfadet terwijl de nieuwe infadet (split-weergave) */
  const [prev, setPrev] = useState<number | null>(null);
  const [visible, setVisible] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const touchX = useRef<number | null>(null);
  const hideTimer = useRef<number | undefined>(undefined);
  const closing = useRef(false);
  /** true als wíj de #slug in de geschiedenis gezet hebben (dan sluit history.back() netjes) */
  const pushedHash = useRef(false);

  const count = data?.images.length ?? 0;
  const detail = data?.detail;

  const go = useCallback(
    (dir: number) => {
      if (count < 2) return;
      setPrev(index);
      setIndex((index + dir + count) % count);
    },
    [count, index],
  );

  /** Verbergt de lightbox (zonder iets aan de URL te doen) */
  const hide = useCallback(() => {
    if (closing.current) return;
    closing.current = true;
    setVisible(false);
    hideTimer.current = window.setTimeout(() => {
      setData(null);
      setPrev(null);
      returnFocus.current?.focus({ preventScroll: true });
    }, FADE_OUT_MS);
  }, []);

  /** Sluiten via ×, Esc of klik naast de foto: ook de #slug weer uit de URL halen */
  const close = useCallback(() => {
    if (closing.current) return;
    if (data?.detail) {
      if (pushedHash.current) {
        pushedHash.current = false;
        hide();
        window.history.back();
        return;
      }
      if (window.location.hash) window.history.replaceState(null, "", window.location.pathname + window.location.search);
    }
    hide();
  }, [data, hide]);

  // Openen
  useEffect(() => {
    const onOpen = (e: Event) => {
      const d = (e as CustomEvent<LightboxData>).detail;
      window.clearTimeout(hideTimer.current);
      closing.current = false;
      returnFocus.current = document.activeElement as HTMLElement;
      if (d.detail) {
        const hash = `#${d.detail.slug}`;
        // Gedeelde link (#slug staat al in de URL): geen extra stap in de geschiedenis
        if (window.location.hash !== hash) {
          window.history.pushState(null, "", hash);
          pushedHash.current = true;
        } else {
          pushedHash.current = false;
        }
      }
      setData(d);
      setIndex(d.index);
      setPrev(null);
      requestAnimationFrame(() => requestAnimationFrame(() => setVisible(true)));
    };
    window.addEventListener(EVENT, onOpen);
    return () => window.removeEventListener(EVENT, onOpen);
  }, []);

  // Terugknop van de browser: de #slug verdwijnt → weergave sluiten
  useEffect(() => {
    if (!detail) return;
    const onPop = () => {
      if (window.location.hash !== `#${detail.slug}`) {
        pushedHash.current = false;
        hide();
      }
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [detail, hide]);

  // Toetsenbord, scroll-lock en focus
  useEffect(() => {
    if (!data) return;
    const html = document.documentElement;
    const prevOverflow = html.style.overflow;
    html.style.overflow = "hidden";
    closeRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      else if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
      else if (e.key === "Tab") {
        // Focus binnen de lightbox houden
        const nodes = Array.from(document.querySelectorAll<HTMLElement>("#lightbox button, #lightbox a"));
        if (!nodes.length) return;
        const first = nodes[0];
        const last = nodes[nodes.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      html.style.overflow = prevOverflow;
    };
  }, [data, go, close]);

  const sizes = detail ? "(min-width:1024px) 60vw, 100vw" : "(min-width:1024px) 86vw, 100vw";

  // Vorige en volgende foto alvast laden
  useEffect(() => {
    if (!data || count < 2) return;
    for (const d of [1, -1]) {
      const img = data.images[(index + d + count) % count];
      const pre = new Image();
      pre.sizes = sizes;
      pre.srcset = img.srcSet;
      pre.src = img.src;
    }
  }, [data, index, count, sizes]);

  if (!data) return null;
  const img = data.images[index];
  const multiple = count > 1;
  const counter = `${pad(index + 1)} / ${pad(count)}`;

  const swipe = {
    onTouchStart: (e: React.TouchEvent) => { touchX.current = e.touches[0].clientX; },
    onTouchEnd: (e: React.TouchEvent) => {
      if (touchX.current === null) return;
      const dx = e.changedTouches[0].clientX - touchX.current;
      if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
      touchX.current = null;
    },
  };

  const closeButton = (
    <button ref={closeRef} type="button" className={`lightbox__btn ${detail ? "lightbox__close" : ""}`} onClick={close} aria-label="Sluiten">
      <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1" aria-hidden="true"><path d="M3 3l14 14M17 3L3 17" /></svg>
    </button>
  );
  const prevButton = (
    <button type="button" className="lightbox__btn lightbox__prev" onClick={() => go(-1)} aria-label="Vorige foto">
      <Arrow className="rotate-180" />
    </button>
  );
  const nextButton = (
    <button type="button" className="lightbox__btn lightbox__next" onClick={() => go(1)} aria-label="Volgende foto">
      <Arrow />
    </button>
  );

  /* ---------- Projectweergave: tekst + foto ---------- */
  if (detail) {
    // De foto die vertrekt en de foto die komt, op elkaar: een zachte crossfade
    const layers = prev !== null && prev !== index ? [prev, index] : [index];
    return (
      <div
        id="lightbox"
        role="dialog"
        aria-modal="true"
        aria-labelledby="lightbox-title"
        className={`lightbox lightbox--split theme-dark ${visible ? "is-open" : ""}`}
      >
        {closeButton}
        <div className="lb-split">
          <div className="lb-split__text">
            <div className="lb-split__copy">
              <p className="t-label text-accent t-num">{detail.number}</p>
              <h2 id="lightbox-title" className="mt-[clamp(1rem,2.6vh,1.5rem)] t-caps !tracking-[0.08em] text-[min(clamp(1.75rem,2.6vw,2.5rem),8vw,5.2vh)] leading-[1.15]">
                {data.title}
              </h2>
              <p className="t-label text-grey mt-[clamp(0.75rem,2.2vh,1.25rem)]">{detail.category}</p>
              <span className="lb-split__rule" aria-hidden="true" />
              <div className="lb-split__body">
                {detail.paragraphs.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
            </div>
          </div>

          <div className="lb-split__media">
            <figure className="lb-split__stage" {...swipe}>
              {layers.map((i) => {
                const im = data.images[i];
                const isIn = i === index;
                return (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    key={im.src}
                    src={im.src}
                    srcSet={im.srcSet}
                    sizes={sizes}
                    alt={isIn ? im.alt : ""}
                    aria-hidden={isIn ? undefined : true}
                    width={im.width}
                    height={im.height}
                    draggable={false}
                    className={`lb-split__img ${isIn ? "is-in" : "is-out"}`}
                    onAnimationEnd={isIn ? () => setPrev(null) : undefined}
                  />
                );
              })}
            </figure>
            {multiple ? (
              <div className="lb-split__controls">
                {prevButton}
                <p className="t-label text-grey t-num" aria-live="polite">{counter}</p>
                {nextButton}
              </div>
            ) : null}
          </div>
        </div>
      </div>
    );
  }

  /* ---------- Enkel foto's ---------- */
  return (
    <div
      id="lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={`${data.title} — foto ${index + 1} van ${count}`}
      className={`lightbox theme-dark ${visible ? "is-open" : ""}`}
      onClick={(e) => { if (e.target === e.currentTarget) close(); }}
      {...swipe}
    >
      {/* Bovenbalk */}
      <div className="lightbox__top wrap">
        <p className="t-label text-accent">{data.label}</p>
        {closeButton}
      </div>

      {/* Foto */}
      <figure className="lightbox__stage" onClick={(e) => { if (e.target === e.currentTarget) close(); }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          key={img.src}
          src={img.src}
          srcSet={img.srcSet}
          sizes={sizes}
          alt={img.alt}
          width={img.width}
          height={img.height}
          className="lightbox__img"
        />
      </figure>

      {multiple ? (
        <>
          {prevButton}
          {nextButton}
        </>
      ) : null}

      {/* Onderschrift */}
      <div className="lightbox__bottom wrap">
        <p className="t-label !tracking-[0.2em]">{data.title}</p>
        <p className="t-label text-grey t-num" aria-live="polite">{counter}</p>
        {data.href ? (
          <Link href={data.href} className="arrow-link !py-0" onClick={() => setData(null)}>
            <span className="label">Bekijk project</span>
            <Arrow />
          </Link>
        ) : <span />}
      </div>
    </div>
  );
}
