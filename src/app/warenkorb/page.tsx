"use client";
import Link from "next/link";
import { useCart } from "@/components/CartContext";
import { cartLines, cartTotals } from "@/components/CartSummary";
import { ProductVisual } from "@/components/ProductVisual";
import { euro, FREE_SHIPPING_FROM_NET } from "@/catalog/pricing";

export default function CartPage() {
  const { items, remove, ready } = useCart();
  const lines = cartLines(items);
  const t = cartTotals(items);
  if (!ready) return <div className="mx-auto max-w-5xl px-4 py-20" />;
  if (lines.length === 0)
    return (
      <div className="mx-auto max-w-5xl px-4 py-24 text-center">
        <h1 className="text-4xl font-extrabold">Dein Warenkorb ist leer</h1>
        <p className="text-muted mt-3">Zeit, etwas Schönes drucken zu lassen.</p>
        <Link href="/sortiment" className="btn btn-primary mt-8">Zum Sortiment</Link>
      </div>
    );
  const missing = FREE_SHIPPING_FROM_NET - t.net;
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 grid lg:grid-cols-[1fr_340px] gap-8 items-start">
      <div>
        <h1 className="text-4xl font-extrabold mb-6">Warenkorb</h1>
        <ul className="space-y-3">
          {lines.map((l) => (
            <li key={l.item.id} className="flex gap-4 rounded-2xl bg-card border border-line p-4">
              <ProductVisual visual={l.product.visual} className="w-28 h-24 rounded-xl shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="flex justify-between gap-4">
                  <Link href={`/produkt/${l.product.slug}`} className="font-bold text-lg hover:text-magenta">
                    {l.product.fixedPrice != null ? l.product.name : `${l.item.config.quantity.toLocaleString("de-DE")} × ${l.product.name}`}
                  </Link>
                  <span className="font-bold whitespace-nowrap">{euro(l.net)}</span>
                </div>
                <p className="text-xs text-muted mt-1">{l.label}</p>
                {l.item.reuseLabel && <p className="text-xs mt-1 text-green-800">✓ Nachbestellung: {l.item.reuseLabel} werden übernommen</p>}
                <button onClick={() => remove(l.item.id)} className="text-xs text-muted underline mt-2 hover:text-magenta">Entfernen</button>
              </div>
            </li>
          ))}
        </ul>
      </div>
      <aside className="rounded-2xl bg-card border border-line p-6 lg:mt-16">
        <Row k="Zwischensumme netto" v={euro(t.net)} />
        <Row k="Versand netto" v={t.shipping === 0 ? "kostenlos" : euro(t.shipping)} />
        <Row k="MwSt. 19 %" v={euro(t.vat)} />
        <div className="border-t border-line my-3" />
        <Row k="Gesamt" v={euro(t.gross)} bold />
        {missing > 0 && !lines.some((l) => l.bulky) && (
          <p className="text-xs mt-3 rounded-lg bg-yellow/40 p-2">Noch {euro(missing)} netto bis zum kostenlosen Versand.</p>
        )}
        <Link href="/kasse" className="btn btn-primary w-full mt-5">Zur Kasse</Link>
      </aside>
    </div>
  );
}

function Row({ k, v, bold }: { k: string; v: string; bold?: boolean }) {
  return <div className={`flex justify-between py-1 ${bold ? "font-extrabold text-lg" : "text-sm"}`}><span>{k}</span><span>{v}</span></div>;
}
