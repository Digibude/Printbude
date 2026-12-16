import type { Category, OptionGroup, Product } from "./types";

// ---------------------------------------------------------------------------
// ACHTUNG: Alle Preise sind PLATZHALTER. Vor dem Livegang mit der eigenen
// Produktionskalkulation ersetzen (Papier, Klick, Rüsten, Weiterverarbeitung).
// ---------------------------------------------------------------------------

export const categories: Category[] = [
  { id: "klassiker", name: "Drucksachen", claim: "Visitenkarten, Flyer, Briefpapier, Broschüren" },
  { id: "grossformat", name: "Großformat", claim: "Plakate, Banner, Rollups, Schilder, Aufkleber" },
  { id: "textil", name: "Textil & Werbemittel", claim: "Shirts, Hoodies, Tassen, Kugelschreiber" },
  { id: "pakete", name: "Agentur-Pakete", claim: "Gestaltung und Druck aus einer Hand" },
];

// Wiederverwendbare Optionsgruppen
const paper = (extra: OptionGroup["values"] = []): OptionGroup => ({
  id: "paper",
  label: "Papier",
  values: [
    { id: "135m", label: "135 g Bilderdruck matt" },
    { id: "170m", label: "170 g Bilderdruck matt", unitAdd: 0.4 },
    { id: "250m", label: "250 g Bilderdruck matt", unitAdd: 1.0 },
    { id: "300m", label: "300 g Bilderdruck matt", unitAdd: 1.4 },
    { id: "120r", label: "120 g Recycling Naturpapier", unitAdd: 0.6, hint: "Blauer Engel" },
    ...extra,
  ],
});

const colors: OptionGroup = {
  id: "colors",
  label: "Farbigkeit",
  values: [
    { id: "4-4", label: "beidseitig farbig (4/4)" },
    { id: "4-0", label: "einseitig farbig (4/0)", factor: 0.85 },
  ],
};

const finishFlat: OptionGroup = {
  id: "finish",
  label: "Veredelung",
  values: [
    { id: "none", label: "ohne" },
    { id: "matt", label: "Mattfolie (Soft-Touch-Optik)", unitAdd: 1.5, setupAdd: 900 },
    { id: "glanz", label: "Glanzfolie", unitAdd: 1.2, setupAdd: 900 },
    { id: "spotuv", label: "partieller UV-Lack", unitAdd: 2.5, setupAdd: 2900 },
  ],
};

export const products: Product[] = [
  // ------------------------------------------------------------- KLASSIKER
  {
    slug: "visitenkarten",
    reorderAfterDays: 180,
    name: "Visitenkarten",
    category: "klassiker",
    visual: "card",
    teaser: "Der erste Eindruck. Ab 250 Stück.",
    description:
      "Visitenkarten im Standardformat 85 × 55 mm auf kräftigem Papier. Optional mit Soft-Touch oder partiellem UV-Lack für den Effekt beim Übergeben.",
    bullets: ["85 × 55 mm, randabfallend", "bis 400 g Karton", "Veredelungen ab 250 Stück"],
    baseSetup: 1290,
    baseUnit: 3.2,
    degression: 0.18,
    quantities: [250, 500, 1000, 2500, 5000],
    groups: [
      {
        id: "paper",
        label: "Karton",
        values: [
          { id: "300m", label: "300 g Bilderdruck matt" },
          { id: "350m", label: "350 g Bilderdruck matt", unitAdd: 0.6 },
          { id: "400m", label: "400 g Premium matt", unitAdd: 1.4 },
          { id: "300r", label: "300 g Recycling Naturkarton", unitAdd: 1.0, hint: "Blauer Engel" },
        ],
      },
      colors,
      finishFlat,
      {
        id: "corners",
        label: "Ecken",
        values: [
          { id: "eckig", label: "eckig" },
          { id: "rund", label: "abgerundet (4 mm)", unitAdd: 0.8, setupAdd: 900 },
        ],
      },
    ],
    productionDays: 3,
    designPrice: 4900,
    badge: "Bestseller",
  },
  {
    slug: "flyer",
    reorderAfterDays: 90,
    name: "Flyer",
    category: "klassiker",
    visual: "flyer",
    teaser: "Der Klassiker für Aktionen, Events und Recruiting.",
    description:
      "Flyer in allen DIN-Formaten. Vom schnellen Event-Flyer auf 135 g bis zum hochwertigen Image-Flyer mit Veredelung.",
    bullets: ["DIN A6 bis DIN A4 und DIN lang", "Papier ab 135 g", "auch auf Recyclingpapier"],
    baseSetup: 1490,
    baseUnit: 4.0,
    degression: 0.22,
    quantities: [100, 250, 500, 1000, 2500, 5000, 10000],
    groups: [
      {
        id: "format",
        label: "Format",
        values: [
          { id: "a5", label: "DIN A5 (148 × 210 mm)" },
          { id: "a6", label: "DIN A6 (105 × 148 mm)", factor: 0.6 },
          { id: "dl", label: "DIN lang (99 × 210 mm)", factor: 0.75 },
          { id: "a4", label: "DIN A4 (210 × 297 mm)", factor: 1.8 },
        ],
      },
      paper(),
      colors,
      finishFlat,
    ],
    productionDays: 3,
    designPrice: 9900,
    badge: "Bestseller",
  },
  {
    slug: "falzflyer",
    reorderAfterDays: 120,
    name: "Falzflyer",
    category: "klassiker",
    visual: "folded",
    teaser: "Mehr Platz für Inhalt: Wickel-, Zickzack- oder Altarfalz.",
    description:
      "Gefalzte Flyer für Preislisten, Speisekarten und Leistungsübersichten. Gefalzt geliefert, sofort einsatzbereit.",
    bullets: ["DIN A4 auf DIN lang gefalzt", "6 oder 8 Seiten", "maschinell gefalzt"],
    baseSetup: 2490,
    baseUnit: 7.5,
    degression: 0.22,
    quantities: [100, 250, 500, 1000, 2500, 5000],
    groups: [
      {
        id: "fold",
        label: "Falzart",
        values: [
          { id: "wickel6", label: "Wickelfalz, 6 Seiten" },
          { id: "zickzack6", label: "Zickzackfalz, 6 Seiten" },
          { id: "altar8", label: "Altarfalz, 8 Seiten", factor: 1.3 },
        ],
      },
      paper(),
      colors,
    ],
    productionDays: 4,
    designPrice: 19900,
  },
  {
    slug: "postkarten",
    reorderAfterDays: 120,
    name: "Postkarten",
    category: "klassiker",
    visual: "postcard",
    teaser: "Für Mailings, Einladungen und Danke-Karten.",
    description: "Postkarten nach Postnorm auf festem Karton, ideal für Direktmailings und Packungsbeilagen.",
    bullets: ["DIN A6 Postnorm", "300 g oder 350 g Karton", "optional Soft-Touch"],
    baseSetup: 1290,
    baseUnit: 5.5,
    degression: 0.2,
    quantities: [100, 250, 500, 1000, 2500, 5000],
    groups: [
      {
        id: "paper",
        label: "Karton",
        values: [
          { id: "300m", label: "300 g Bilderdruck matt" },
          { id: "350m", label: "350 g Bilderdruck matt", unitAdd: 0.8 },
          { id: "300r", label: "300 g Recycling", unitAdd: 1.2 },
        ],
      },
      colors,
      finishFlat,
    ],
    productionDays: 3,
    designPrice: 5900,
  },
  {
    slug: "briefpapier",
    reorderAfterDays: 180,
    name: "Briefpapier",
    category: "klassiker",
    visual: "letter",
    teaser: "Laserdruckerfest, im Corporate Design.",
    description: "Briefbogen DIN A4, laser- und inkjetgeeignet. Die Basis jeder Geschäftsausstattung.",
    bullets: ["DIN A4", "90 g oder 100 g Offset", "laserdruckerfest"],
    baseSetup: 1490,
    baseUnit: 6.0,
    degression: 0.2,
    quantities: [250, 500, 1000, 2500, 5000],
    groups: [
      {
        id: "paper",
        label: "Papier",
        values: [
          { id: "90o", label: "90 g Offset weiß" },
          { id: "100o", label: "100 g Offset weiß", unitAdd: 0.4 },
          { id: "100r", label: "100 g Recycling", unitAdd: 0.8 },
        ],
      },
      {
        id: "colors",
        label: "Farbigkeit",
        values: [
          { id: "4-0", label: "einseitig farbig (4/0)" },
          { id: "4-4", label: "beidseitig farbig (4/4)", factor: 1.2 },
        ],
      },
    ],
    productionDays: 3,
    designPrice: 4900,
  },
  {
    slug: "broschueren",
    reorderAfterDays: 365,
    name: "Broschüren",
    category: "klassiker",
    visual: "brochure",
    teaser: "Rückendrahtheftung, 8 bis 64 Seiten.",
    description:
      "Broschüren und Kataloge mit Rückendrahtheftung. Umschlag optional auf stärkerem Papier und mit Folie.",
    bullets: ["DIN A5 oder DIN A4", "8 bis 64 Seiten", "Umschlag optional 300 g"],
    baseSetup: 4900,
    baseUnit: 28,
    degression: 0.25,
    quantities: [25, 50, 100, 250, 500, 1000, 2500],
    groups: [
      {
        id: "format",
        label: "Format",
        values: [
          { id: "a5", label: "DIN A5 Hochformat" },
          { id: "a4", label: "DIN A4 Hochformat", factor: 1.7 },
        ],
      },
      {
        id: "pages",
        label: "Seitenzahl",
        values: [
          { id: "8", label: "8 Seiten", factor: 0.6 },
          { id: "12", label: "12 Seiten", factor: 0.8 },
          { id: "16", label: "16 Seiten" },
          { id: "24", label: "24 Seiten", factor: 1.4 },
          { id: "32", label: "32 Seiten", factor: 1.8 },
          { id: "48", label: "48 Seiten", factor: 2.6 },
          { id: "64", label: "64 Seiten", factor: 3.4 },
        ],
      },
      paper(),
      {
        id: "cover",
        label: "Umschlag",
        values: [
          { id: "same", label: "wie Inhalt" },
          { id: "300", label: "300 g Bilderdruck", unitAdd: 6 },
          { id: "300matt", label: "300 g mit Mattfolie", unitAdd: 11, setupAdd: 1500 },
        ],
      },
    ],
    productionDays: 5,
    designPrice: 4900, // pro Seite wäre realistischer, siehe Roadmap
  },

  // ------------------------------------------------------------ GROSSFORMAT
  {
    slug: "plakate",
    reorderAfterDays: 60,
    name: "Plakate",
    category: "grossformat",
    visual: "poster",
    teaser: "Von A3 bis A0 für Schaufenster und Events.",
    description: "Plakate im Digitaldruck, brillante Farben, für den Innen- und geschützten Außenbereich.",
    bullets: ["DIN A3 bis DIN A0", "135 g oder 170 g Papier", "ab 1 Stück"],
    baseSetup: 690,
    baseUnit: 290,
    degression: 0.2,
    quantities: [1, 5, 10, 25, 50, 100, 250],
    groups: [
      {
        id: "format",
        label: "Format",
        values: [
          { id: "a3", label: "DIN A3 (297 × 420 mm)", factor: 0.5 },
          { id: "a2", label: "DIN A2 (420 × 594 mm)" },
          { id: "a1", label: "DIN A1 (594 × 841 mm)", factor: 1.9 },
          { id: "a0", label: "DIN A0 (841 × 1189 mm)", factor: 3.6 },
        ],
      },
      {
        id: "paper",
        label: "Material",
        values: [
          { id: "135", label: "135 g Bilderdruck glänzend" },
          { id: "170", label: "170 g Bilderdruck matt", unitAdd: 30 },
          { id: "blueback", label: "Blueback (Plakatwand)", unitAdd: 20 },
        ],
      },
    ],
    productionDays: 2,
    designPrice: 7900,
    bulky: true,
  },
  {
    slug: "rollup",
    name: "Rollup",
    category: "grossformat",
    visual: "rollup",
    teaser: "Messe, Empfang, Recruiting-Event. Inklusive Tasche.",
    description:
      "Rollup-Display mit bedrucktem Banner, Aluminium-Kassette und Transporttasche. In 30 Sekunden aufgebaut.",
    bullets: ["inkl. System und Tasche", "blickdichtes PET-Material", "Höhe 200 cm"],
    baseSetup: 0,
    baseUnit: 7900,
    degression: 0.06,
    quantities: [1, 2, 3, 5, 10],
    groups: [
      {
        id: "format",
        label: "Breite",
        values: [
          { id: "85", label: "85 × 200 cm" },
          { id: "100", label: "100 × 200 cm", unitAdd: 1000 },
          { id: "120", label: "120 × 200 cm", unitAdd: 2500 },
        ],
      },
      {
        id: "system",
        label: "System",
        values: [
          { id: "basic", label: "Basic" },
          { id: "premium", label: "Premium mit Wechselkassette", unitAdd: 3500 },
        ],
      },
    ],
    productionDays: 4,
    designPrice: 14900,
    bulky: true,
    badge: "Messe-Liebling",
  },
  {
    slug: "pvc-banner",
    name: "PVC-Banner",
    category: "grossformat",
    visual: "banner",
    teaser: "Wetterfest für Bauzaun, Fassade und Vereinsfest.",
    description: "Robuste Frontlit-Banner, UV-beständig, mit Saum und Ösen für die schnelle Montage.",
    bullets: ["510 g Frontlit PVC", "Saum und Ösen alle 50 cm", "wetterfest"],
    baseSetup: 990,
    baseUnit: 3900,
    degression: 0.08,
    quantities: [1, 2, 3, 5, 10, 20],
    groups: [
      {
        id: "format",
        label: "Größe",
        values: [
          { id: "200x100", label: "200 × 100 cm" },
          { id: "300x100", label: "300 × 100 cm", factor: 1.45 },
          { id: "340x173", label: "340 × 173 cm (Bauzaun)", factor: 2.6 },
          { id: "500x100", label: "500 × 100 cm", factor: 2.3 },
        ],
      },
      {
        id: "finish",
        label: "Konfektion",
        values: [
          { id: "oesen", label: "Saum + Ösen" },
          { id: "tunnel", label: "Hohlsaum oben/unten", unitAdd: 900 },
          { id: "keine", label: "ohne, nur geschnitten", unitAdd: -500 },
        ],
      },
    ],
    productionDays: 3,
    designPrice: 9900,
    bulky: true,
  },
  {
    slug: "aufkleber",
    reorderAfterDays: 120,
    name: "Aufkleber",
    category: "grossformat",
    visual: "sticker",
    teaser: "Rund, eckig oder Konturschnitt. Für Verpackung, Laptop, Auto.",
    description: "Aufkleber auf Vinylfolie, wasserfest und UV-beständig, auf Bogen oder einzeln geschnitten.",
    bullets: ["weiße oder transparente Folie", "wasserfest", "Konturschnitt möglich"],
    baseSetup: 1990,
    baseUnit: 9,
    degression: 0.3,
    quantities: [50, 100, 250, 500, 1000, 2500, 5000],
    groups: [
      {
        id: "format",
        label: "Größe",
        values: [
          { id: "5", label: "bis 5 × 5 cm", factor: 0.7 },
          { id: "8", label: "bis 8 × 8 cm" },
          { id: "12", label: "bis 12 × 12 cm", factor: 1.8 },
        ],
      },
      {
        id: "material",
        label: "Material",
        values: [
          { id: "weiss", label: "Vinyl weiß glänzend" },
          { id: "matt", label: "Vinyl weiß matt", unitAdd: 1 },
          { id: "transparent", label: "Vinyl transparent", unitAdd: 3 },
        ],
      },
      {
        id: "cut",
        label: "Schnitt",
        values: [
          { id: "rund", label: "rund / eckig" },
          { id: "kontur", label: "Konturschnitt", unitAdd: 4, setupAdd: 1500 },
        ],
      },
    ],
    productionDays: 4,
    designPrice: 4900,
  },
  {
    slug: "schilder",
    name: "Schilder (Alu-Dibond)",
    category: "grossformat",
    visual: "sign",
    teaser: "Firmenschild, Praxisschild, Wegweiser. Langlebig.",
    description:
      "Schilder aus Aluminium-Verbundplatte, direkt bedruckt. Für innen und außen, optional mit Bohrungen.",
    bullets: ["3 mm Alu-Dibond", "UV-Direktdruck", "optional mit Bohrungen"],
    baseSetup: 990,
    baseUnit: 2900,
    degression: 0.08,
    quantities: [1, 2, 3, 5, 10, 25],
    groups: [
      {
        id: "format",
        label: "Größe",
        values: [
          { id: "30x20", label: "30 × 20 cm", factor: 0.6 },
          { id: "40x30", label: "40 × 30 cm" },
          { id: "60x40", label: "60 × 40 cm", factor: 1.8 },
          { id: "100x50", label: "100 × 50 cm", factor: 3.4 },
        ],
      },
      {
        id: "holes",
        label: "Befestigung",
        values: [
          { id: "none", label: "ohne Bohrungen" },
          { id: "4", label: "4 Bohrungen", unitAdd: 300 },
          { id: "abstand", label: "inkl. 4 Abstandshalter", unitAdd: 1900 },
        ],
      },
    ],
    productionDays: 4,
    designPrice: 6900,
    bulky: true,
  },

  // --------------------------------------------------------------- TEXTIL
  {
    slug: "t-shirts",
    reorderAfterDays: 365,
    name: "T-Shirts",
    category: "textil",
    visual: "shirt",
    teaser: "Teamwear, Merch, Event. Ab 10 Stück.",
    description: "Bio-Baumwoll-Shirts mit Direktdruck oder Siebdruck. Größen frei mischbar, bitte im Hinweis angeben.",
    bullets: ["100 % Bio-Baumwolle", "Größen XS bis 3XL mischbar", "Brust und/oder Rücken"],
    baseSetup: 2900,
    baseUnit: 990,
    degression: 0.12,
    quantities: [10, 25, 50, 100, 250, 500],
    groups: [
      {
        id: "color",
        label: "Shirtfarbe",
        values: [
          { id: "weiss", label: "weiß" },
          { id: "schwarz", label: "schwarz", unitAdd: 80 },
          { id: "navy", label: "navy", unitAdd: 80 },
          { id: "grau", label: "heather grey", unitAdd: 80 },
        ],
      },
      {
        id: "print",
        label: "Druckpositionen",
        values: [
          { id: "brust", label: "Brust links (bis 10 cm)" },
          { id: "front", label: "Front groß (bis A4)", unitAdd: 250 },
          { id: "front-ruecken", label: "Front + Rücken groß", unitAdd: 600, setupAdd: 2900 },
        ],
      },
    ],
    productionDays: 7,
    designPrice: 7900,
  },
  {
    slug: "hoodies",
    reorderAfterDays: 365,
    name: "Hoodies",
    category: "textil",
    visual: "hoodie",
    teaser: "Der Teamwear-Favorit. Bestickt oder bedruckt.",
    description: "Schwere Bio-Hoodies mit Druck oder Stick. Für Team, Crew und Employer Branding, das man trägt.",
    bullets: ["Bio-Baumwolle, 350 g/m²", "Druck oder Stick", "Größen mischbar"],
    baseSetup: 2900,
    baseUnit: 2490,
    degression: 0.1,
    quantities: [10, 25, 50, 100, 250],
    groups: [
      {
        id: "color",
        label: "Farbe",
        values: [
          { id: "schwarz", label: "schwarz" },
          { id: "navy", label: "navy" },
          { id: "grau", label: "heather grey" },
          { id: "sand", label: "sand" },
        ],
      },
      {
        id: "print",
        label: "Veredelung",
        values: [
          { id: "druck-brust", label: "Druck Brust links" },
          { id: "druck-gross", label: "Druck Front + Rücken", unitAdd: 600, setupAdd: 2900 },
          { id: "stick", label: "Stick Brust links", unitAdd: 450, setupAdd: 4900 },
        ],
      },
    ],
    productionDays: 8,
    designPrice: 7900,
  },
  {
    slug: "tassen",
    name: "Tassen",
    category: "textil",
    visual: "mug",
    teaser: "Spülmaschinenfest. Fürs Büro oder als Kundengeschenk.",
    description: "Keramiktassen im Sublimationsdruck, rundum bedruckbar und spülmaschinenfest.",
    bullets: ["330 ml Keramik", "Rundumdruck", "spülmaschinenfest"],
    baseSetup: 1490,
    baseUnit: 590,
    degression: 0.1,
    quantities: [12, 24, 48, 96, 240],
    groups: [
      {
        id: "type",
        label: "Tasse",
        values: [
          { id: "weiss", label: "weiß klassisch" },
          { id: "innen", label: "innen & Henkel farbig", unitAdd: 120 },
          { id: "matt", label: "matt schwarz (Gravur-Look)", unitAdd: 250 },
        ],
      },
    ],
    productionDays: 6,
    designPrice: 4900,
  },
  {
    slug: "kugelschreiber",
    reorderAfterDays: 180,
    name: "Kugelschreiber",
    category: "textil",
    visual: "pen",
    teaser: "Das meistgenutzte Werbemittel Deutschlands.",
    description: "Kunststoff- oder Metallkugelschreiber mit Logo-Druck, blau schreibend.",
    bullets: ["Logo 1-farbig oder farbig", "Großraummine blau", "ab 100 Stück"],
    baseSetup: 3900,
    baseUnit: 45,
    degression: 0.15,
    quantities: [100, 250, 500, 1000, 2500, 5000],
    groups: [
      {
        id: "model",
        label: "Modell",
        values: [
          { id: "kunststoff", label: "Kunststoff, Druckmechanik" },
          { id: "recycling", label: "Recycling-Kunststoff", unitAdd: 15 },
          { id: "metall", label: "Metall mit Lasergravur", unitAdd: 110 },
        ],
      },
    ],
    productionDays: 10,
    designPrice: 0,
  },

  // --------------------------------------------------------------- PAKETE
  {
    slug: "gruender-kit",
    name: "Gründer-Kit",
    category: "pakete",
    visual: "bundle",
    teaser: "Logo-Reinzeichnung, Visitenkarten, Briefpapier, Flyer. Fertig für Tag 1.",
    description:
      "Alles, was ein neues Unternehmen am ersten Tag braucht, gestaltet von unseren Designern und gedruckt im eigenen Haus. Ein Ansprechpartner, ein Preis.",
    bullets: [
      "Gestaltung durch Printbude inkl. 2 Korrekturschleifen",
      "500 Visitenkarten (350 g, Soft-Touch)",
      "500 Briefbogen + Word-Vorlage",
      "1.000 Flyer DIN lang",
    ],
    baseSetup: 0,
    baseUnit: 0,
    degression: 0,
    quantities: [1],
    groups: [],
    productionDays: 10,
    designPrice: 0,
    fixedPrice: 69000,
    badge: "inkl. Gestaltung",
  },
  {
    slug: "recruiting-kit",
    name: "Recruiting-Kit",
    category: "pakete",
    visual: "bundle",
    teaser: "Rollup, Plakate, Flyer und Social-Grafiken für Deine nächste Stellenanzeige.",
    description:
      "Employer Branding zum Anfassen: Wir gestalten Deine Recruiting-Kampagne einmal und spielen sie offline und online aus. Inklusive Grafiken für Instagram, LinkedIn und Facebook.",
    bullets: [
      "Kampagnen-Gestaltung inkl. Claim",
      "1 Rollup 85 × 200 cm",
      "10 Plakate DIN A1",
      "500 Flyer DIN A5",
      "6 Social-Media-Grafiken (Feed + Story)",
    ],
    baseSetup: 0,
    baseUnit: 0,
    degression: 0,
    quantities: [1],
    groups: [],
    productionDays: 12,
    designPrice: 0,
    fixedPrice: 149000,
    badge: "Print + Social",
  },
  {
    slug: "messe-kit",
    name: "Messe-Kit",
    category: "pakete",
    visual: "bundle",
    teaser: "Auffallen am Stand: Rollups, Banner, Flyer, Giveaways.",
    description:
      "Ein durchgängiger Messeauftritt mit Gestaltung, Großformat und Streuartikeln, termingerecht zum Messestart geliefert.",
    bullets: [
      "Gestaltung des Messeauftritts",
      "2 Rollups Premium 100 × 200 cm",
      "1 PVC-Banner 300 × 100 cm",
      "1.000 Flyer DIN A5",
      "250 Kugelschreiber mit Logo",
    ],
    baseSetup: 0,
    baseUnit: 0,
    degression: 0,
    quantities: [1],
    groups: [],
    productionDays: 12,
    designPrice: 0,
    fixedPrice: 179000,
  },
];

export function getProduct(slug: string) {
  return products.find((p) => p.slug === slug);
}

export function productsByCategory(id: string) {
  return products.filter((p) => p.category === id);
}

export function getCategory(id: string) {
  return categories.find((c) => c.id === id);
}
