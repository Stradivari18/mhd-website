/** De drie letters van het MHD-logo (M, H, D) als aparte vormen, zodat ze ook los te animeren zijn. */
export const LOGO_VIEWBOX = "0 0 141.24 54.18";
export const LOGO_PATHS = [
  "M34.14,54.18V27.54h-.3l-13.02,21.96h-1.08L6.72,27.54h-.3v26.64H0V15H6.9l13.62,23.1h.12l13.62-23.1h6.6V54.18h-6.72Z",
  "M54.42,39.18V0h6.72V14.82h21.3V0h6.72V39.18h-6.72V20.82h-21.3v18.36h-6.72Z",
  "M102.72,54.18V15h18.78c7.08,0,11.04,1.98,14.4,5.22,3.48,3.6,5.34,8.64,5.34,14.34s-2.04,11.22-5.76,14.82c-3.36,3-6.9,4.8-13.98,4.8h-18.78Zm18.48-6c4.98,0,6.66-1.14,9-3.06,2.52-2.52,4.02-6.36,4.02-10.56s-1.32-7.74-3.78-10.26c-2.22-2.04-4.32-3.3-9.24-3.3h-11.76v27.18h11.76Z",
] as const;

/** Bestaand MHD-logo (vector, overgenomen van totaalprojecten-mhd.be). Kleur volgt `currentColor`. */
export function Logo({ className = "" }: { className?: string }) {
  return (
    <svg viewBox={LOGO_VIEWBOX} fill="currentColor" className={className} aria-hidden="true" focusable="false">
      {LOGO_PATHS.map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}

export function Arrow({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 10" fill="none" stroke="currentColor" strokeWidth="1" className={`arrow ${className}`} aria-hidden="true" focusable="false">
      <path d="M0 5h19M15 1l4 4-4 4" />
    </svg>
  );
}
