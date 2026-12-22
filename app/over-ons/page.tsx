import { Picture } from "@/components/Picture";
import { SketchStep } from "@/components/motion/SketchStep";
import { ArrowLink } from "@/components/ui";
import { site } from "@/content/site";
import { werkwijze } from "@/content/werkwijze";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Over ons",
  description:
    "MHD combineert drie generaties ervaring met een scherp oog voor materiaal, vorm en afwerking. Eigen atelier in Izegem.",
  path: "/over-ons/",
});

const delay = (ms: number) => ({ "--reveal-delay": `${ms}ms` }) as React.CSSProperties;

/** De stappen van "Zo werken we" staan in content/werkwijze.ts (tekst, foto, alt). */
const STEP_RATIO = "16 / 10";

export default function AboutPage() {
  return (
    <>
      {/* Opening — Drie generaties vakmanschap */}
      <section className="theme-kalk" aria-labelledby="about-title">
        <div className="wrap pt-[clamp(3rem,6vw,6rem)] pb-[var(--section)]">
          <div className="grid-12 gap-y-12 items-center">
            <div className="col-span-12 md:col-span-6 lg:col-span-5 lg:col-start-2">
              <Picture slug="residentie-kalk-en-eik" id="03" alt="Afgeronde kastwand in kalkafwerking" sizes="(min-width:1024px) 42vw, (min-width:768px) 50vw, 100vw" ratio="4 / 5" priority />
            </div>
            <div className="col-span-12 md:col-span-6 md:col-start-7 lg:col-span-6 lg:col-start-7 @container" data-reveal style={delay(150)}>
              <p className="t-label rule text-accent mb-8">Over MHD</p>
              {/* Zelfde stijl als de titel "Projecten"; krimpt enkel als het langste woord anders niet in de kolom past */}
              <h1 id="about-title" data-title-reveal className="t-display t-caps !tracking-[0.06em] about-title">Drie generaties vakmanschap</h1>
              <p className="t-lead text-grey mt-6">Een verhaal van ervaring, precisie en aandacht voor materiaal.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Familiebedrijf — statement op zwart met een beeld uit het atelier */}
      <section className="theme-dark" aria-labelledby="dna-title">
        <div className="wrap py-[var(--section)]">
          <div className="grid-12 gap-y-12 items-end">
            <div className="col-span-12 lg:col-span-5" data-reveal>
              <p className="t-label rule text-accent mb-8">Familiebedrijf</p>
              <h2 id="dna-title" data-title-reveal className="t-h1 t-caps !tracking-[0.06em]">Hout zit in ons DNA</h2>
              <p className="t-lead text-grey mt-8 max-w-[34ch]">
                Van vader op zoon, al drie generaties. Vandaag staat Dieter Holvoet aan het roer, samen met een team van acht vakmensen.
              </p>
            </div>
            <div className="col-span-12 lg:col-span-7 lg:col-start-6" data-reveal style={delay(150)}>
              <Picture slug="over-ons" id="01" alt="Twee vakmensen van MHD overleggen aan de werkbank in het atelier" sizes="(min-width:1024px) 58vw, 100vw" ratio="16 / 10" />
            </div>
          </div>
        </div>
      </section>

      {/* Zo werken we — de stappen uit content/werkwijze.ts, afwisselend beeld links en rechts */}
      <section className="theme-light overflow-x-clip" aria-labelledby="steps-title">
        <div className="wrap py-[var(--section)]">
          <div className="grid-12 gap-y-6 items-end mb-[clamp(4rem,8vw,8rem)]" data-reveal>
            <p className="col-span-12 lg:col-span-3 t-label rule text-accent">Zo werken we</p>
            <h2 id="steps-title" data-title-reveal className="col-span-12 lg:col-span-8 t-h2">Van eerste schets tot het moment dat u thuiskomt</h2>
          </div>

          <ol className="flex flex-col gap-[clamp(4.5rem,9vw,9rem)]">
            {werkwijze.map((st, i) => {
              const flip = i % 2 === 1;
              return (
                <li
                  key={st.nummer}
                  // Stap met schets: extra ruimte erboven zodat de schets niet in de sectietitel komt
                  className={`grid-12 gap-y-8 items-center ${st.schets ? "pt-[clamp(1.5rem,4vw,2.5rem)] lg:pt-0 lg:mt-[clamp(4rem,8vw,8.5rem)]" : ""}`}
                  data-reveal
                >
                  {st.schets ? (
                    <SketchStep className={`col-span-12 sm:col-span-10 md:col-span-8 lg:col-span-5 ${flip ? "lg:col-start-8 lg:order-2" : ""}`}>
                      <Picture
                        slug="over-ons"
                        id={st.foto}
                        alt={st.alt}
                        sizes="(min-width:1024px) 40vw, (min-width:768px) 66vw, 100vw"
                        ratio={st.verhouding ?? STEP_RATIO}
                      />
                    </SketchStep>
                  ) : (
                    // Eigen (staande) verhouding: smallere kolom, zoals stap 01
                    <div
                      className={
                        st.verhouding
                          ? `col-span-12 sm:col-span-10 md:col-span-8 lg:col-span-5 ${flip ? "lg:col-start-8 lg:order-2" : ""}`
                          : `col-span-12 lg:col-span-7 ${flip ? "lg:col-start-6 lg:order-2" : ""}`
                      }
                    >
                      <Picture
                        slug="over-ons"
                        id={st.foto}
                        alt={st.alt}
                        sizes={st.verhouding ? "(min-width:1024px) 40vw, (min-width:768px) 66vw, 100vw" : "(min-width:1024px) 58vw, 100vw"}
                        ratio={st.verhouding ?? STEP_RATIO}
                      />
                    </div>
                  )}
                  <div className={`col-span-12 md:col-span-8 lg:col-span-4 ${flip ? "lg:col-start-1 lg:order-1" : "lg:col-start-9"}`}>
                    <span className="t-label text-accent t-num">{st.nummer}</span>
                    <h3 className="mt-5 t-caps !tracking-[0.1em] text-[clamp(1.375rem,2vw,1.875rem)] leading-[1.2]">{st.titel}</h3>
                    <p className="text-grey mt-4 t-lead max-w-[32ch]">{st.tekst}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      {/* Atelier */}
      <section className="theme-dark">
        <div className="wrap pt-[var(--section)] pb-[clamp(3rem,6vw,6rem)]">
        <div className="grid-12 gap-y-10 items-end">
          <div className="col-span-12 lg:col-span-7" data-reveal>
            <p className="t-label rule text-accent mb-8">Atelier</p>
            <h2 data-title-reveal className="t-h1 t-caps !tracking-[0.06em]">
              {site.address.street}
              <br />
              {site.address.postalCode} {site.address.city}
            </h2>
          </div>
          <div className="col-span-12 lg:col-span-4 lg:col-start-9 flex flex-col gap-2 lg:items-end" data-reveal style={delay(150)}>
            <ArrowLink href="/projecten/">Bekijk onze projecten</ArrowLink>
            <ArrowLink href="/contact/">Neem contact op</ArrowLink>
          </div>
        </div>
        </div>
      </section>
    </>
  );
}
