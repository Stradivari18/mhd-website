/**
 * Centrale GSAP-setup. Importeer gsap en plugins altijd van hier, nooit rechtstreeks
 * uit "gsap": zo worden de plugins precies één keer en enkel in de browser geregistreerd.
 *
 *   import { gsap, useGSAP, EASE } from "@/lib/gsap";
 *
 * Licentie: GSAP Standard "no charge" license (gratis, ook commercieel) — https://gsap.com/standard-license
 */
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { Flip } from "gsap/Flip";
import { CustomEase } from "gsap/CustomEase";

let registered = false;

if (typeof window !== "undefined" && !registered) {
  gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText, Flip, CustomEase);
  registered = true;
}

/** Huisstijl-easings. Pas hier aan om ze overal tegelijk te wijzigen. */
export const EASE = {
  /** "Schuifdeur": zacht vertrek, krachtige beweging, zachte landing */
  door: typeof window !== "undefined" ? CustomEase.create("mhdDoor", "M0,0 C0.72,0 0.18,1 1,1") : "power4.inOut",
  /** Rustig binnenkomen van elementen */
  soft: "power3.out",
};

export { gsap, useGSAP, ScrollTrigger, SplitText, Flip, CustomEase };
