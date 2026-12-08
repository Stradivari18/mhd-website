"use client";

import Link from "next/link";
import { useEffect } from "react";
import { openLightbox, type LightboxData } from "./Lightbox";

type Data = Omit<LightboxData, "index">;

/**
 * Projecttegel: een klik opent de foto's in de lightbox.
 * Ctrl/Cmd-klik, middelklik of zonder JavaScript gaat de link gewoon naar de projectpagina.
 */
export function ProjectTileLink({ href, data, className, ariaLabel, children }: { href: string; data: Data; className?: string; ariaLabel: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className={className}
      aria-label={ariaLabel}
      aria-haspopup="dialog"
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        e.preventDefault();
        openLightbox({ ...data, index: 0 });
      }}
    >
      {children}
    </Link>
  );
}

/** Galerijfoto op een projectpagina: opent de lightbox op deze foto. */
export function ZoomButton({ data, index, label, children }: { data: Data; index: number; label: string; children: React.ReactNode }) {
  return (
    <button
      type="button"
      className="zoomable group"
      aria-haspopup="dialog"
      aria-label={`Vergroot foto: ${label}`}
      onClick={() => openLightbox({ ...data, index })}
    >
      {children}
    </button>
  );
}

/**
 * Opent het project uit de URL (#<slug>) bij het laden van de pagina en bij
 * vooruit/terug in de browser. Zo werkt een gedeelde link als /projecten/#poolhouse-kortrijk.
 */
export function ProjectHashOpener({ items }: { items: Data[] }) {
  useEffect(() => {
    const check = () => {
      const slug = decodeURIComponent(window.location.hash.slice(1));
      const d = slug && items.find((i) => i.detail?.slug === slug);
      if (d && !document.getElementById("lightbox")) openLightbox({ ...d, index: 0 });
    };
    // Een frame wachten, zodat de lightbox in de layout al luistert
    const raf = requestAnimationFrame(check);
    window.addEventListener("popstate", check);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("popstate", check);
    };
  }, [items]);
  return null;
}
