import type { Product, ProductConfig, SpeedId } from "./types";

export const VAT_RATE = 0.19;
export const SHIPPING_NET = 690; // Standardpaket
export const SHIPPING_BULKY_NET = 1490; // Sperrgut (Rollup, Banner, Schilder, Plakate)
export const FREE_SHIPPING_FROM_NET = 10000; // ab 100 € netto versandkostenfrei (Standardpaket)

export const speeds: { id: SpeedId; label: string; factor: number; dayDelta: number }[] = [
  { id: "standard", label: "Standard", factor: 1, dayDelta: 0 },
  { id: "express", label: "Express", factor: 1.3, dayDelta: -1 },
  { id: "overnight", label: "Overnight", factor: 1.6, dayDelta: -99 }, // = 1 Werktag
];

export function productionDaysFor(product: Product, speed: SpeedId) {
  const s = speeds.find((x) => x.id === speed) ?? speeds[0];
  return Math.max(1, product.productionDays + s.dayDelta);
}

/** Overnight nur für einfache Drucksachen sinnvoll */
export function allowedSpeeds(product: Product) {
  if (product.category === "pakete") return speeds.filter((s) => s.id === "standard");
  if (product.category === "textil") return speeds.filter((s) => s.id !== "overnight");
  return speeds;
}

export function defaultConfig(product: Product): ProductConfig {
  const options: Record<string, string> = {};
  for (const g of product.groups) options[g.id] = g.values[0].id;
  return { options, quantity: product.quantities[0] <= 10 ? product.quantities[0] : product.quantities[Math.min(1, product.quantities.length - 1)], speed: "standard", designService: false };
}

export class ConfigError extends Error {}

/** Prüft die Konfiguration gegen den Katalog. Wirft ConfigError bei Manipulation. */
export function validateConfig(product: Product, cfg: ProductConfig): ProductConfig {
  if (!product.quantities.includes(cfg.quantity)) throw new ConfigError("Ungültige Menge");
  if (!allowedSpeeds(product).some((s) => s.id === cfg.speed)) throw new ConfigError("Ungültige Produktionszeit");
  const options: Record<string, string> = {};
  for (const g of product.groups) {
    const v = cfg.options?.[g.id];
    if (!g.values.some((x) => x.id === v)) throw new ConfigError(`Ungültige Option: ${g.label}`);
    options[g.id] = v;
  }
  const designService = product.designPrice > 0 && !!cfg.designService;
  return { options, quantity: cfg.quantity, speed: cfg.speed, designService };
}

/** Nettopreis der Druckleistung in Cent (ohne Gestaltung). */
export function printPrice(product: Product, cfg: ProductConfig): number {
  if (product.fixedPrice != null) return product.fixedPrice * cfg.quantity;

  let setup = product.baseSetup;
  let unit = product.baseUnit;
  let factor = 1;
  for (const g of product.groups) {
    const v = g.values.find((x) => x.id === cfg.options[g.id]);
    if (!v) continue;
    setup += v.setupAdd ?? 0;
    unit += v.unitAdd ?? 0;
    factor *= v.factor ?? 1;
  }
  const minQ = product.quantities[0];
  const degression = Math.pow(cfg.quantity / minQ, -product.degression);
  const raw = (setup + Math.max(0, unit) * degression * cfg.quantity) * factor;
  const speed = speeds.find((s) => s.id === cfg.speed)?.factor ?? 1;
  // auf 10 Cent runden, wirkt "ehrlicher" als krumme Centbeträge
  return Math.round((raw * speed) / 10) * 10;
}

export function itemNet(product: Product, cfg: ProductConfig): number {
  return printPrice(product, cfg) + (cfg.designService ? product.designPrice : 0);
}

export function configLabel(product: Product, cfg: ProductConfig): string {
  const parts = product.groups.map((g) => {
    const v = g.values.find((x) => x.id === cfg.options[g.id]);
    return `${g.label}: ${v?.label ?? "?"}`;
  });
  const sp = speeds.find((s) => s.id === cfg.speed);
  if (product.category !== "pakete") parts.push(`Produktion: ${sp?.label} (${productionDaysFor(product, cfg.speed)} WT)`);
  if (cfg.designService) parts.push("inkl. Gestaltungsservice");
  return parts.join(" · ");
}

export type Totals = { net: number; shipping: number; vat: number; gross: number };

export function totals(lines: { net: number; bulky: boolean }[]): Totals {
  const net = lines.reduce((a, l) => a + l.net, 0);
  const hasBulky = lines.some((l) => l.bulky);
  let shipping = 0;
  if (lines.length > 0) {
    if (hasBulky) shipping = SHIPPING_BULKY_NET;
    else shipping = net >= FREE_SHIPPING_FROM_NET ? 0 : SHIPPING_NET;
  }
  const vat = Math.round((net + shipping) * VAT_RATE);
  return { net, shipping, vat, gross: net + shipping + vat };
}

export function euro(cents: number) {
  return (cents / 100).toLocaleString("de-DE", { style: "currency", currency: "EUR" });
}

/** Werktage addieren (Sa/So überspringen). Feiertage: siehe Roadmap. */
export function addBusinessDays(from: Date, days: number) {
  const d = new Date(from);
  // Bestellungen nach 12 Uhr starten am nächsten Werktag
  if (d.getHours() >= 12) days += 1;
  while (days > 0) {
    d.setDate(d.getDate() + 1);
    if (d.getDay() !== 0 && d.getDay() !== 6) days--;
  }
  return d;
}

export function deliveryDate(product: Product, speed: SpeedId, now = new Date()) {
  // Produktion + 1 Werktag Versand (DHL)
  return addBusinessDays(now, productionDaysFor(product, speed) + 1);
}
