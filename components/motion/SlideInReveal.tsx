"use client";

import { useRef } from "react";
import { useSlideInReveal } from "./useSlideInReveal";

/**
 * Wrapper die de slide-in reveal activeert voor de `[data-slide-reveal]`-blokken erin.
 * Zo blijft de pagina zelf een server component.
 */
export function SlideInReveal({ className, children }: { className?: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useSlideInReveal(ref);
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
