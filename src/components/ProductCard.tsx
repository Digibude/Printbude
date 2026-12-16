import Link from "next/link";
import type { Product } from "@/catalog/types";
import { defaultConfig, euro, printPrice } from "@/catalog/pricing";
import { ProductVisual } from "./ProductVisual";

export function fromPrice(p: Product) {
  if (p.fixedPrice != null) return p.fixedPrice;
  const c = defaultConfig(p);
  // günstigste Kombination: jeweils günstigste Option, kleinste Menge
  let min = Infinity;
  for (const q of [p.quantities[0]]) {
    const opts: Record<string, string> = {};
    for (const g of p.groups) {
      let best = g.values[0].id, bestP = Infinity;
      for (const v of g.values) {
        const price = printPrice(p, { ...c, quantity: q, options: { ...c.options, ...opts, [g.id]: v.id } });
        if (price < bestP) { bestP = price; best = v.id; }
      }
      opts[g.id] = best;
    }
    min = Math.min(min, printPrice(p, { ...c, quantity: q, options: opts }));
  }
  return min;
}

export function ProductCard({ p }: { p: Product }) {
  return (
    <Link href={`/produkt/${p.slug}`} className="group rounded-2xl bg-card border border-line overflow-hidden hover:shadow-xl hover:-translate-y-0.5 transition-all">
      <div className="relative">
        <ProductVisual visual={p.visual} className="w-full aspect-[6/5] group-hover:scale-[1.03] transition-transform" />
        {p.badge && <span className="absolute top-3 left-3 rounded-full bg-ink text-white text-xs font-semibold px-3 py-1">{p.badge}</span>}
      </div>
      <div className="p-5">
        <h3 className="text-xl font-bold">{p.name}</h3>
        <p className="text-sm text-muted mt-1 min-h-10">{p.teaser}</p>
        <p className="mt-3 text-sm">
          {p.fixedPrice != null ? "Paketpreis " : "ab "}
          <span className="font-bold text-lg">{euro(fromPrice(p))}</span>
          <span className="text-muted"> netto</span>
        </p>
      </div>
    </Link>
  );
}
