import type { Metadata, Viewport } from "next";
import "./globals.css";
import "./motion.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { RevealObserver } from "@/components/RevealObserver";
import { LightboxHost } from "@/components/Lightbox";
import { IntroOverlay } from "@/components/motion/IntroOverlay";
import { TitleReveal } from "@/components/motion/TitleReveal";
import { site } from "@/content/site";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} — Interieur, exterieur en totaalprojecten`,
    template: `%s — ${site.name}`,
  },
  description: site.description,
  applicationName: site.name,
  openGraph: {
    type: "website",
    locale: "nl_BE",
    siteName: site.name,
    images: [{ url: "/og.jpg", width: 1200, height: 630, alt: site.name }],
  },
  twitter: { card: "summary_large_image" },
  formatDetection: { telephone: false },
  // De voorbeeldversie in een submap (GitHub Pages) niet laten indexeren: enkel het eigen domein telt.
  ...(process.env.NEXT_PUBLIC_BASE_PATH ? { robots: { index: false, follow: false } } : {}),
};

export const viewport: Viewport = {
  themeColor: "#0b0b0b",
};

/** Draait vóór de eerste paint. Key en vangnet-tijd: pas hier aan. */
const INTRO_SCRIPT = `(function(){var d=document.documentElement;d.classList.add('js');try{if(!sessionStorage.getItem('mhd-intro-seen')&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){d.classList.add('intro-pending');sessionStorage.setItem('mhd-intro-seen','1');window.__mhdIntroFailsafe=setTimeout(function(){d.classList.remove('intro-pending')},4000)}}catch(e){}})();`;

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "HomeAndConstructionBusiness",
  name: site.name,
  url: `${site.url}/`,
  image: `${site.url}/og.jpg`,
  logo: `${site.url}/logo.svg`,
  telephone: "+32475267331",
  email: site.email,
  vatID: site.vat,
  address: {
    "@type": "PostalAddress",
    streetAddress: site.address.street,
    postalCode: site.address.postalCode,
    addressLocality: site.address.city,
    addressCountry: site.address.country,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="nl-BE" suppressHydrationWarning>
      <head>
        {/* Sweet Sans Pro — lettertype van het MHD-logo, via de bestaande Adobe Fonts-kit van MHD */}
        <link rel="preconnect" href="https://use.typekit.net" crossOrigin="" />
        <link rel="preconnect" href="https://p.typekit.net" crossOrigin="" />
        <link rel="stylesheet" href="https://use.typekit.net/ytx6hpy.css" />
        {/* - "js": reveal-animaties enkel wanneer JavaScript beschikbaar is
            - "intro-pending": intro-paneel tonen bij het eerste bezoek in deze sessie
              (niet bij "minder beweging"); vangnet haalt het na 4 s altijd weg */}
        <script dangerouslySetInnerHTML={{ __html: INTRO_SCRIPT }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </head>
      <body className="min-h-dvh flex flex-col">
        <a href="#inhoud" className="skip-link">Naar de inhoud</a>
        <Header />
        <main id="inhoud" className="flex-1">{children}</main>
        <Footer />
        <RevealObserver />
        <LightboxHost />
        <IntroOverlay />
        <TitleReveal />
      </body>
    </html>
  );
}
