/**
 * PROJECTEN — centrale datastructuur.
 * De projectenpagina, de projectweergave (lightbox), de projectpagina's en de homepage
 * halen hun gegevens allemaal uit dit ene bestand. Paginacode hoef je niet aan te raken.
 *
 * Een tekst aanpassen:
 *   - Zoek het project hieronder (op `title` of `slug`) en pas het veld aan:
 *       title          projecttitel
 *       description    korte omschrijving (projectpagina, zoekmachines)
 *       beschrijving   langere tekst in de projectweergave: één tekst per alinea, tussen "…"
 *       gallery[].alt  omschrijving van een foto (voor schermlezers en Google)
 *
 * Een project toevoegen:
 *   1. Zet de originele foto's in  fotos/<slug>/01.jpg, 02.jpg, …  (volgorde = galerijvolgorde)
 *   2. Voer `npm run images` uit (maakt de geoptimaliseerde WebP-versies + afmetingen aan)
 *   3. Kopieer hieronder een bestaand project, geef het een nieuw `id`, `slug` en `order`
 *      en vul de velden in. `order` bepaalt ook het nummer (01, 02, …) op de site.
 *
 * Velden: slug (= id in de URL, bv. /projecten/#<slug>), order (= nummer), title (= titel),
 * categories[0] (= categorie), description (= korte omschrijving), beschrijving,
 * gallery (= foto's: bestandsnaam + alt-tekst).
 *
 * De structuur is bewust "plat" gehouden, zodat ze later 1-op-1 naar een CMS
 * (Sanity, Payload, …) kan worden overgezet: elk veld hieronder wordt dan een CMS-veld.
 */

export type Category = "interieur" | "exterieur" | "totaalprojecten";

export const categories: { slug: Category; label: string; intro: string }[] = [
  { slug: "interieur", label: "Interieur", intro: "Maatwerk voor iedere ruimte." },
  { slug: "exterieur", label: "Exterieur", intro: "Doordachte oplossingen voor buiten." },
  { slug: "totaalprojecten", label: "Totaalprojecten", intro: "Van eerste idee tot laatste detail." },
];

export type ProjectImage = {
  /** Bestandsnaam zonder extensie in fotos/<slug>/ (bv. "01") */
  id: string;
  alt: string;
  /** Optioneel focuspunt voor uitsneden, als CSS object-position (bv. "50% 30%") */
  focus?: string;
};

export type Project = {
  id: number;
  slug: string;
  title: string;
  /** Eerste categorie = hoofdcategorie (wordt als label getoond) */
  categories: Category[];
  description: string;
  /** Langere tekst in de projectweergave (lightbox): één string per alinea */
  beschrijving: string[];
  /** Beeld bovenaan de projectpagina (liggend) */
  hero: string;
  /** Liggende en staande coverfoto voor de overzichtsgrids */
  cover: string;
  coverPortrait: string;
  gallery: ProjectImage[];
  order: number;
  featured: boolean;
  /** Het project dat als "Geselecteerd project" op de homepage staat (slechts één) */
  spotlight?: boolean;
  /** Nooit beeldvullend in het projectenoverzicht: smaller en gecentreerd */
  smal?: boolean;
  location?: string;
  year?: number;
  scope?: string[];
};

// Beschrijvingen zijn voorstellen — laten nakijken door MHD vóór livegang.
export const projects: Project[] = [
  {
    id: 1,
    slug: "residentie-kalk-en-eik",
    title: "Residentie in kalk en eik",
    categories: ["interieur"],
    location: "Knokke",
    description:
      "Een volledige binnenafwerking in maatwerk: keuken, kastenwanden, slaapkamers en kinderkamer. Greeploze volumes in kalkafwerking, gecombineerd met eiken fronten en grepen.",
    beschrijving: [
      "Een woning waar rust de toon zet. Kalkafgewerkte wanden en warm eiken vormen een ingetogen palet dat het daglicht zacht opvangt en door de ruimte laat vloeien.",
      "Het maatwerk schrijnwerk verbindt keuken, eet- en leefruimte tot één geheel: een strakke kastenwand die zich terugtrekt, een eiland dat overloopt in een geïntegreerde zitbank, en details die bewust onzichtbaar blijven. Een interieur dat niet om aandacht vraagt, maar het dagelijkse leven draagt.",
    ],
    hero: "01",
    cover: "05",
    coverPortrait: "03",
    order: 1,
    featured: true,
    spotlight: true,
    scope: ["Keuken", "Maatkasten", "Slaapkamers", "Kinderkamer"],
    gallery: [
      { id: "01", alt: "Leefruimte met keuken, eettafel en zithoek in kalk en eik" },
      { id: "02", alt: "Gang met kamerhoge, greeploze maatkasten" },
      { id: "03", alt: "Afgeronde kastwand in kalkafwerking" },
      { id: "04", alt: "Eiken kastdeuren met houten grepen" },
      { id: "05", alt: "Keukeneiland met zitbank en eettafel" },
      { id: "06", alt: "Keuken met eiken fronten en natuurstenen werkblad" },
      { id: "07", alt: "Kastenwand met geïntegreerde oven" },
      { id: "08", alt: "Keuken met inbouwtoestellen en open schappen" },
      { id: "09", alt: "Slaapkamer met maatwerk hoofdbord en bovenkasten" },
      { id: "10", alt: "Slaapkamer met tv-meubel op maat" },
      { id: "11", alt: "Stapelbed in eiken" },
      { id: "12", alt: "Kinderkamer met stapelbed en kleerkast" },
      { id: "13", alt: "Keuken met afgerond eiland en open schappen in eiken" },
      { id: "14", alt: "Leefruimte met tv-meubel op maat" },
      { id: "15", alt: "Badkamer met eiken wastafelmeubel" },
      { id: "16", alt: "Doorkijk naar de slaapkamer naast de kastenwand met oven" },
      { id: "17", alt: "Kastenwand in kalkafwerking bij het raam" },
      { id: "18", alt: "Kraan in een wand van kalk boven greeploze kasten" },
    ],
  },
  {
    id: 2,
    slug: "uitbouw-leefruimte",
    title: "Uitbouw en leefruimte",
    categories: ["totaalprojecten", "exterieur", "interieur"],
    description:
      "Een uitbouw waarin binnen en buiten op elkaar aansluiten. Gevelbekleding, keuken in zwart eiken, eiken wandbekleding en maatkasten als één geheel.",
    beschrijving: [
      "Een uitbouw die de woning opent naar de tuin. Buiten staat een donkere gevelbekleding naast lichte baksteen; binnen geeft een eiken wandbekleding de ruimte warmte en samenhang. Grote glaspartijen laten het licht diep naar binnen vallen.",
      "Het maatwerk is tot in de details op elkaar afgestemd: een keuken in zwart eiken met een donker natuurstenen werkblad, een bar met een geribbeld front en een tv-wand met open nissen. Binnen en buiten lezen als één doordacht geheel.",
    ],
    hero: "02",
    cover: "01",
    coverPortrait: "06",
    order: 2,
    featured: true,
    scope: ["Uitbouw", "Gevelbekleding", "Keuken", "Wandbekleding", "Maatkasten"],
    gallery: [
      { id: "01", alt: "Eethoek in de uitbouw met eiken wandbekleding" },
      { id: "02", alt: "Zicht van buitenaf op de nieuwe leefruimte" },
      { id: "03", alt: "Keuken in zwart eiken met natuurstenen werkblad" },
      { id: "04", alt: "Zwarte keukenkast met open nissen" },
      { id: "05", alt: "Zwarte buitendeur in de nieuwe gevel" },
      { id: "06", alt: "Gevel met zwarte bekleding en glaspartij" },
      { id: "07", alt: "Tv-wand met open kasten" },
      { id: "08", alt: "Bar met ribbelfront tegen de eiken wand" },
      { id: "09", alt: "Haard tegen de eiken wandbekleding" },
      { id: "10", alt: "Keuken met bar in zwart eiken" },
      { id: "11", alt: "Natuurstenen werkblad tegen de eiken wand" },
      { id: "12", alt: "Detail van spoelbak en kraan" },
      { id: "13", alt: "Detail van een kastfront in zwart eiken" },
      { id: "14", alt: "Gevel van de uitbouw met donkere bekleding en grote glaspartij" },
      { id: "15", alt: "Eiken deur naast de lichte baksteen" },
      { id: "16", alt: "De uitbouw aan het zwembad" },
      { id: "17", alt: "Detail van de bar met geribbeld front in zwart eiken" },
      { id: "18", alt: "Eiken deur, naadloos opgenomen in de eiken wandbekleding" },
    ],
  },
  {
    id: 3,
    slug: "poolhouse-kortrijk",
    title: "Poolhouse",
    categories: ["exterieur", "totaalprojecten"],
    location: "Kortrijk",
    description:
      "Een poolhouse met houten gevelbekleding en grote glaspartijen. Binnen een eiken wand en een bar met zwart werkblad.",
    beschrijving: [
      "Een poolhouse aan het zwembad, opgevat als een rustig paviljoen in de tuin. Een gevel in verticaal hout en grote glazen wanden laten het volume licht ogen en vervagen de grens tussen binnen en buiten.",
      "Binnen loopt het eiken door over de wanden en omkadert het een bar met een zwart werkblad en open nissen. Onder het overdekte terras ontstaat een beschutte plek om te zitten, met zicht op het water. Een eenvoudig volume, met aandacht voor elke aansluiting.",
    ],
    hero: "01",
    cover: "03",
    coverPortrait: "07",
    order: 3,
    featured: true,
    scope: ["Poolhouse", "Gevelbekleding", "Binnenafwerking", "Bar"],
    gallery: [
      { id: "01", alt: "Poolhouse met houten gevelbekleding aan het zwembad" },
      { id: "02", alt: "Binnenruimte van de poolhouse met eiken wand" },
      { id: "03", alt: "Poolhouse en zwembad" },
      { id: "04", alt: "Bar met zwart werkblad en hanglampen" },
      { id: "05", alt: "Overdekt terras van de poolhouse" },
      { id: "06", alt: "Zithoek in de poolhouse" },
      { id: "07", alt: "Binnenruimte met bar en eiken wandbekleding" },
      { id: "08", alt: "Zwembad met de poolhouse op de achtergrond" },
    ],
  },
  {
    id: 4,
    slug: "appartement-nieuwpoort",
    title: "Appartement",
    categories: ["interieur"],
    location: "Nieuwpoort",
    description:
      "Keuken, schuifwanden en kastenwanden in licht eiken, gecombineerd met terrazzo. Toestellen en opbergruimte zijn volledig geïntegreerd.",
    beschrijving: [
      "Een appartement in zachte, lichte tinten. Licht eiken en terrazzo vormen samen een helder palet dat het daglicht weerkaatst en de ruimtes een kalme samenhang geeft.",
      "De keuken zit achter een glazen wand, met eiken fronten, een werkblad en spatwand in terrazzo en open schappen die het geheel licht houden. Kast- en schuifwanden zijn op maat ingepast. Ook binnenin is aan alles gedacht: toestellen en afvalbakken verdwijnen volledig in het meubel.",
    ],
    hero: "01",
    cover: "01",
    coverPortrait: "02",
    order: 4,
    featured: true,
    scope: ["Keuken", "Schuifwanden", "Kastenwanden"],
    gallery: [
      { id: "01", alt: "Leefruimte met keuken en open kasten" },
      { id: "02", alt: "Keuken in licht eiken achter een glazen wand" },
      { id: "03", alt: "Werkblad in terrazzo met eiken fronten" },
      { id: "04", alt: "Keuken met terrazzo en eiken bovenkasten" },
      { id: "05", alt: "Witte schuifwand op maat" },
      { id: "06", alt: "Detail van eiken front en terrazzo" },
      { id: "07", alt: "Kastenwand met verlichte open nis" },
      { id: "08", alt: "Open nis met verlichting en terrazzo" },
      { id: "09", alt: "Keukenlade met ingebouwde afvalbakken" },
    ],
  },
  {
    id: 5,
    slug: "maatkasten-bureau",
    title: "Maatkasten en bureau",
    categories: ["interieur"],
    description:
      "Kamerhoge kastenwanden met ingefreesde grepen, doorgetrokken tot een bureau op maat.",
    beschrijving: [
      "Kamerhoge kastenwanden die opgaan in de architectuur van de kamer. De fronten in een zachte, warme tint lopen strak door tot aan het plafond, met verticale grepen die in het front zijn ingefreesd en nauwelijks opvallen.",
      "De kastenwand loopt over in een bureau op maat met een houten blad, zodat opbergen en werken één doorlopend geheel vormen. Een open kast met houten legplanken breekt het ritme. Maatwerk dat zich terugtrekt: rustig, functioneel en tot in de details afgewerkt.",
    ],
    hero: "01",
    cover: "01",
    coverPortrait: "02",
    order: 5,
    featured: false,
    scope: ["Kastenwanden", "Bureau"],
    gallery: [
      { id: "01", alt: "Bureau op maat naast een kastenwand" },
      { id: "02", alt: "Kamerhoge kastenwand in een slaapkamer" },
      { id: "03", alt: "Detail van een ingefreesde greep" },
      { id: "04", alt: "Kastenwand met open kast en bureau" },
      { id: "05", alt: "Kastenwand naast het raam" },
      { id: "06", alt: "Detail van een greep" },
      { id: "07", alt: "Bureau op maat" },
      { id: "08", alt: "Kastdeuren met verticale grepen" },
    ],
  },
  {
    id: 6,
    slug: "horeca-interieur",
    title: "Horeca-interieur",
    categories: ["interieur"],
    description:
      "Toog, achterbuffet, wandbekleding en vaste zitbanken voor een café. Gemaakt voor intensief dagelijks gebruik.",
    beschrijving: [
      "Een café met een warme, huiselijke sfeer onder een houten balkenplafond. Een lange toog met een donker blad en houten fronten, en daarachter een buffet met verlichte nissen.",
      "Het maatwerk is gemaakt voor intensief dagelijks gebruik, met robuuste materialen en kasten die achter de toog binnen handbereik liggen. Langs de wand lopen vaste zitbanken. Wandbekleding en meubilair vormen één geheel, zodat de zaak rust uitstraalt, ook wanneer het druk is.",
    ],
    hero: "01",
    cover: "01",
    coverPortrait: "07",
    order: 6,
    featured: false,
    scope: ["Toog", "Achterbuffet", "Wandbekleding", "Zitbanken"],
    gallery: [
      { id: "01", alt: "Toog met verlicht achterbuffet" },
      { id: "02", alt: "Lange toog met barkrukken" },
      { id: "03", alt: "Zithoek met wandbekleding" },
      { id: "04", alt: "Detail van de toog" },
      { id: "05", alt: "Café-interieur met toog" },
      { id: "06", alt: "Zicht over de volledige zaak" },
      { id: "07", alt: "Vaste zitbank met wandverlichting" },
    ],
  },
  {
    id: 7,
    slug: "interieur-licht-eiken",
    title: "Interieur in licht eiken",
    categories: ["interieur"],
    location: "Oostduinkerke",
    description:
      "Keuken, kasten en slaapkamers in licht eiken, gecombineerd met een lichte natuursteen. Ook de wasmachine en het stapelbed zijn op maat ingewerkt.",
    beschrijving: [
      "Een interieur in zachte, lichte tinten. Licht eiken en een bleke natuursteen geven de ruimtes een rustige helderheid, en laten het daglicht zacht over de oppervlakken glijden.",
      "In de keuken loopt het werkblad in een vloeiende ronding over een eiken onderbouw, met een open nis in het eiland. Kamerhoge kasten, een slaapkamer met kasten rond het bed en een stapelbed in eiken volgen dezelfde lijn. Zelfs de wasmachine verdwijnt achter een eiken front.",
    ],
    hero: "01",
    cover: "08",
    coverPortrait: "04",
    order: 7,
    featured: false,
    scope: ["Keuken", "Kastenwanden", "Slaapkamers", "Stapelbed"],
    gallery: [
      { id: "01", alt: "Keuken met natuurstenen werkblad en eiken fronten" },
      { id: "02", alt: "Kamerhoge lichte kastdeuren met slanke grepen" },
      { id: "03", alt: "Eiland met open eiken nis" },
      { id: "04", alt: "Spoelbak onder het raam met eiken lades" },
      { id: "05", alt: "Afgerond natuurstenen werkblad op een eiken onderbouw" },
      { id: "06", alt: "Slaapkamer met gestoffeerd hoofdbord en kasten op maat" },
      { id: "07", alt: "Wasmachine ingewerkt in een eiken kast" },
      { id: "08", alt: "Leefruimte met zithoek en eettafel" },
      { id: "09", alt: "Stapelbed in eiken met ladder" },
    ],
  },
  {
    id: 8,
    slug: "bnb-herenhuis",
    title: "B&B in een herenhuis",
    categories: ["interieur"],
    description:
      "Kamers van een B&B in een herenhuis: kasten en paneelwanden op maat, een bureau en wastafelmeubels in donker hout met natuursteen.",
    beschrijving: [
      "Een herenhuis waar het karakter van het pand bewaard bleef. Lichte paneelwanden, ingebouwde kasten en donker hout sluiten aan bij de hoge ruimtes en de klassieke details, met een donker plafond als rustig kader.",
      "Het maatwerk is ingetogen en warm: wastafelmeubels in donker hout met een blad in natuursteen, een bureau met zwarte grepen en kasten die opgaan in de wanden. Zo voelt elke kamer als een plek om tot rust te komen.",
    ],
    hero: "01",
    cover: "05",
    coverPortrait: "01",
    order: 8,
    featured: false,
    scope: ["Kasten", "Paneelwanden", "Wastafelmeubels", "Bureau"],
    gallery: [
      { id: "01", alt: "Kamer met bed, wenteltrap en kasten op maat" },
      { id: "02", alt: "Detail van het bureau in donker hout met zwarte greep" },
      { id: "03", alt: "Wastafelmeubel met natuurstenen blad, met doorkijk naar de kamer" },
      { id: "04", alt: "Detail van het natuurstenen blad op het houten meubel" },
      { id: "05", alt: "Zithoek tussen paneelwanden en kasten op maat" },
    ],
  },
  {
    id: 9,
    slug: "tuinpaviljoen-houten-gevels",
    title: "Tuinpaviljoen en houten gevels",
    categories: ["exterieur"],
    description:
      "Een tuinpaviljoen met glazen wanden en houten zijgevel, een houten volume met overkapping en een gebogen houten poort in een bakstenen gevel.",
    beschrijving: [
      "Hout dat buiten mag verouderen en een eigen patina krijgt. Verticale houten bekleding geeft de volumes een sobere, eerlijke uitstraling, naast baksteen, dakpannen en grote glaspartijen.",
      "Een tuinpaviljoen met glazen wanden opent zich naar het gras. Een houten volume met overkapping sluit aan op de woning, en een gebogen houten poort volgt de boog van de bakstenen gevel. Telkens maatwerk dat zich voegt naar wat er al stond.",
    ],
    hero: "02",
    cover: "06",
    coverPortrait: "05",
    order: 9,
    featured: false,
    scope: ["Tuinpaviljoen", "Gevelbekleding", "Overkapping", "Poort"],
    gallery: [
      { id: "01", alt: "Tuinpaviljoen met glazen wanden en terras" },
      { id: "02", alt: "Tuinpaviljoen met houten zijgevel in het gras" },
      { id: "03", alt: "Houten bekleding onder het overdekte deel" },
      { id: "04", alt: "Gebogen houten poort in een bakstenen gevel" },
      { id: "05", alt: "Bijgebouw met houten gevel en gebogen poort" },
      { id: "06", alt: "Houten volume tegen de bakstenen woning" },
      { id: "07", alt: "Hoek van het houten volume met overkapping" },
    ],
  },
  {
    id: 10,
    slug: "carport-eiken",
    title: "Carport in eiken",
    categories: ["exterieur"],
    description: "Een carport in eiken met een zichtbare dakconstructie en een pannendak.",
    beschrijving: [
      "Een carport die aansluit bij de woning en de tuin. Eiken staanders, een zichtbare dakconstructie en een pannendak geven het geheel de uitstraling van een klassiek bijgebouw.",
      "Onder het dak blijft de houtconstructie volledig zichtbaar: spanten, gordingen en verbindingen die met zorg zijn uitgewerkt. Een gesloten houten wand geeft beschutting aan één zijde. Eenvoudig van opzet, met aandacht voor de verhoudingen en het hout.",
    ],
    hero: "02",
    cover: "02",
    coverPortrait: "01",
    order: 10,
    featured: false,
    scope: ["Carport"],
    gallery: [
      { id: "01", alt: "Zicht onder de eiken dakconstructie van de carport" },
      { id: "02", alt: "Eiken carport met pannendak naast de woning" },
    ],
  },
  {
    id: 11,
    slug: "buitenkeuken",
    title: "Buitenkeuken",
    categories: ["exterieur"],
    description: "Een buitenkeuken op maat in hout en zwart, met plaats voor een barbecue en een kamado.",
    beschrijving: [
      "Koken in de tuin, met dezelfde zorg als binnen. Een buitenkeuken op maat waarin houten fronten en een zwart frame een rustig, robuust geheel vormen.",
      "Barbecue en kamado krijgen elk hun eigen plek, met een houten werkblad ertussen en kasten om alles op te bergen. Het meubel staat op wielen en blijft zo verplaatsbaar op het terras. Gemaakt om buiten te staan en elk seizoen gebruikt te worden.",
    ],
    hero: "01",
    cover: "01",
    coverPortrait: "02",
    order: 11,
    featured: false,
    smal: true,
    scope: ["Buitenkeuken"],
    gallery: [
      { id: "01", alt: "Buitenkeuken met barbecue en kamado op het terras" },
      { id: "02", alt: "Buitenkeuken in hout en zwart, zijaanzicht" },
    ],
  },
];

export const sortedProjects = [...projects].sort((a, b) => a.order - b.order);

export const getProject = (slug: string) => projects.find((p) => p.slug === slug);

export const projectsIn = (cat: Category) => sortedProjects.filter((p) => p.categories.includes(cat));

export const categoryLabel = (cat: Category) => categories.find((c) => c.slug === cat)!.label;

export const imageAlt = (p: Project, id: string) => p.gallery.find((g) => g.id === id)?.alt ?? p.title;
