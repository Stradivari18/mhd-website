/**
 * "ZO WERKEN WE" — de stappen op de Over ons-pagina.
 *
 * Een tekst aanpassen: wijzig `titel` of `tekst` hieronder.
 *
 * Een foto vervangen:
 *   1. Zet de nieuwe foto in  fotos/over-ons/stap-01.jpg  (stap-02.jpg, … stap-05.jpg)
 *      — zelfde naam als het veld `foto` hieronder; .jpg, .png of .webp mag.
 *      Verwijder eerst de oude versie met dezelfde naam (bv. stap-02.webp).
 *   2. Voer  npm run images -- --force  uit (maakt de geoptimaliseerde WebP-versies opnieuw aan).
 *   3. Pas de `alt`-tekst aan zodat ze beschrijft wat er op de nieuwe foto te zien is.
 *
 * Een stap toevoegen of verwijderen: voeg een object toe of haal er een weg.
 * De layout (foto afwisselend links en rechts) past zich vanzelf aan.
 *
 * Stap 01 toont de render van een bar met de potloodschets erover (veld `schets`).
 * Positie, grootte, kleur en opacity van de schets: app/motion.css → .sketch-step.
 *
 * Stap 05 toont de afgewerkte bar (staand, 4 / 5).
 *
 * ⚠️ Voorlopige foto's: stap 03 en 04 hergebruiken bestaande atelierfoto's,
 * stap 02 een detail uit het project "Residentie in kalk en eik". Te vervangen door MHD.
 */

export type Stap = {
  nummer: string;
  titel: string;
  tekst: string;
  /** Bestandsnaam in fotos/over-ons/ zonder extensie */
  foto: string;
  alt: string;
  /** Eigen beeldverhouding (standaard 16 / 10), bv. "4 / 5" voor een staande foto */
  verhouding?: string;
  /** Toon de potloodschets uit public/images/over-ons-schets/ over en naast de foto */
  schets?: boolean;
};

export const werkwijze: Stap[] = [
  {
    nummer: "01",
    titel: "Ontwerp & digitalisering",
    tekst:
      "Elk project begint op tekentafel en scherm. We vertalen uw wensen en de afmetingen ter plaatse naar een nauwkeurige technische tekening, en zetten die om in een digitaal ontwerp waarin elk onderdeel tot op de millimeter vastligt.",
    foto: "stap-01",
    alt: "Afgewerkte render van een bar met eiken balken, natuurstenen toog en rotan barkrukken",
    verhouding: "4 / 5",
    schets: true,
  },
  {
    nummer: "02",
    titel: "Optimalisatie",
    tekst:
      "Het digitale ontwerp wordt doorgerekend en geoptimaliseerd voor productie. Zo benutten we elke plaat zo efficiënt mogelijk en beperken we afval, waarna de bestanden rechtstreeks naar onze machines gaan. Geen tussenstappen, geen ruimte voor interpretatie.",
    foto: "stap-02",
    alt: "Eiken kastdeuren met houten grepen",
  },
  {
    nummer: "03",
    titel: "Verzagen & labelen",
    tekst:
      "De panelen worden met precisie op maat gezaagd. Elk onderdeel krijgt meteen een eigen label, zodat het van werkplaats tot plaatsing traceerbaar blijft en alles op de juiste plek terechtkomt.",
    foto: "stap-03",
    alt: "Medewerker van MHD aan de paneelzaag in het atelier",
  },
  {
    nummer: "04",
    titel: "Frezen & afwerking",
    tekst:
      "Vervolgens worden de onderdelen gefreesd en tot in het kleinste detail afgewerkt. Hier krijgt het schrijnwerk zijn uiteindelijke vorm: strakke lijnen, verzorgde kanten en een afwerking die tijdloos blijft.",
    foto: "stap-04",
    alt: "Vakman freest een massief houten kader in het atelier",
  },
  {
    nummer: "05",
    titel: "Plaatsing",
    tekst:
      "De plaatsing gebeurt door ons eigen team. Dezelfde mensen die uw project zien ontstaan, werken het bij u af. Van eerste schets tot laatste detail blijft alles in eigen handen: van A tot Z inhouse.",
    foto: "stap-05",
    alt: "Afgewerkte bar met natuurstenen toog, eiken lamellen en rotan barkrukken onder eiken balken",
    verhouding: "4 / 5",
  },
];
