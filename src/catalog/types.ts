// Alle Geldbeträge in CENT, netto.

export type OptionValue = {
  id: string;
  label: string;
  hint?: string;
  /** Aufschlag pro Stück in Cent */
  unitAdd?: number;
  /** Einmaliger Aufschlag (Rüstkosten) in Cent */
  setupAdd?: number;
  /** Multiplikator auf den Gesamtpreis (z. B. Format) */
  factor?: number;
};

export type OptionGroup = {
  id: string;
  label: string;
  values: OptionValue[];
};

export type Visual =
  | "card"
  | "flyer"
  | "folded"
  | "postcard"
  | "letter"
  | "brochure"
  | "poster"
  | "rollup"
  | "banner"
  | "sticker"
  | "sign"
  | "shirt"
  | "hoodie"
  | "mug"
  | "pen"
  | "bundle";

export type CategoryId = "klassiker" | "grossformat" | "textil" | "pakete";

export type Product = {
  slug: string;
  name: string;
  category: CategoryId;
  visual: Visual;
  teaser: string;
  description: string;
  bullets: string[];
  /** Rüstkosten Basis in Cent */
  baseSetup: number;
  /** Stückkosten Basis in Cent */
  baseUnit: number;
  /** Mengendegression: Stückpreis * (menge/minMenge)^-degression */
  degression: number;
  quantities: number[];
  groups: OptionGroup[];
  /** Produktionstage (Werktage) bei Standard */
  productionDays: number;
  /** Gestaltungsservice netto in Cent, 0 = nicht angeboten */
  designPrice: number;
  /** Festpreis-Pakete (inkl. Gestaltung) */
  fixedPrice?: number;
  badge?: string;
  /** Nach wie vielen Tagen ab Versand an Nachbestellung erinnern (leer = nie) */
  reorderAfterDays?: number;
  /** Größter Paketversand? Dann Sperrgut-Zuschlag */
  bulky?: boolean;
};

export type Category = {
  id: CategoryId;
  name: string;
  claim: string;
};

export type ProductConfig = {
  options: Record<string, string>;
  quantity: number;
  speed: SpeedId;
  designService: boolean;
};

export type SpeedId = "standard" | "express" | "overnight";
