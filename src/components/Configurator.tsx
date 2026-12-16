"use client";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { Product, ProductConfig } from "@/catalog/types";
import { allowedSpeeds, defaultConfig, deliveryDate, euro, itemNet, printPrice, VAT_RATE } from "@/catalog/pricing";
import { useCart } from "./CartContext";

export function Configurator({ product }: { product: Product }) {
  const [cfg, setCfg] = useState<ProductConfig>(() => defaultConfig(product));
  const [added, setAdded] = useState(false);
  const { add } = useCart();
  const router = useRouter();

  const net = itemNet(product, cfg);
  const speeds = allowedSpeeds(product);
  const isBundle = product.fixedPrice != null;
  const date = useMemo(() => deliveryDate(product, cfg.speed), [product, cfg.speed]);

  const set = (patch: Partial<ProductConfig>) => { setAdded(false); setCfg((c) => ({ ...c, ...patch })); };

  return (
    <div className="grid lg:grid-cols-[1fr_360px] gap-8 items-start">
      <div className="space-y-8">
        {product.groups.map((g) => (
          <fieldset key={g.id}>
            <legend className="font-bold text-lg mb-3">{g.label}</legend>
            <div className="grid sm:grid-cols-2 gap-2">
              {g.values.map((v) => {
                const active = cfg.options[g.id] === v.id;
                return (
                  <button type="button" key={v.id}
                    onClick={() => set({ options: { ...cfg.options, [g.id]: v.id } })}
                    className={`text-left rounded-xl border-2 px-4 py-3 transition ${active ? "border-magenta bg-magenta/5" : "border-line bg-white hover:border-ink/40"}`}>
                    <span className="font-semibold text-sm">{v.label}</span>
                    {v.hint && <span className="ml-2 text-xs rounded-full bg-green-100 text-green-800 px-2 py-0.5">{v.hint}</span>}
                  </button>
                );
              })}
            </div>
          </fieldset>
        ))}

        {!isBundle && (
          <fieldset>
            <legend className="font-bold text-lg mb-3">Produktionszeit</legend>
            <div className="grid sm:grid-cols-3 gap-2">
              {speeds.map((s) => {
                const active = cfg.speed === s.id;
                const d = deliveryDate(product, s.id);
                return (
                  <button type="button" key={s.id} onClick={() => set({ speed: s.id })}
                    className={`text-left rounded-xl border-2 px-4 py-3 transition ${active ? "border-magenta bg-magenta/5" : "border-line bg-white hover:border-ink/40"}`}>
                    <span className="font-semibold text-sm block">{s.label}</span>
                    <span className="text-xs text-muted">Lieferung {d.toLocaleDateString("de-DE", { weekday: "short", day: "2-digit", month: "2-digit" })}</span>
                  </button>
                );
              })}
            </div>
          </fieldset>
        )}

        {!isBundle && (
          <fieldset>
            <legend className="font-bold text-lg mb-3">Auflage</legend>
            <div className="rounded-xl border border-line overflow-hidden bg-white">
              <table className="w-full text-sm">
                <thead className="bg-paper text-muted">
                  <tr><th className="text-left px-4 py-2">Menge</th><th className="text-right px-4 py-2">Stückpreis</th><th className="text-right px-4 py-2">Gesamt netto</th></tr>
                </thead>
                <tbody>
                  {product.quantities.map((q) => {
                    const p = printPrice(product, { ...cfg, quantity: q });
                    const active = cfg.quantity === q;
                    return (
                      <tr key={q} onClick={() => set({ quantity: q })}
                        className={`cursor-pointer border-t border-line ${active ? "bg-magenta/10 font-bold" : "hover:bg-paper"}`}>
                        <td className="px-4 py-2.5">{active ? "● " : "○ "}{q.toLocaleString("de-DE")} Stück</td>
                        <td className="px-4 py-2.5 text-right">{(p / q / 100).toLocaleString("de-DE", { style: "currency", currency: "EUR", minimumFractionDigits: p / q < 100 ? 3 : 2 })}</td>
                        <td className="px-4 py-2.5 text-right">{euro(p)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </fieldset>
        )}

        {product.designPrice > 0 && (
          <fieldset>
            <legend className="font-bold text-lg mb-3">Druckdaten</legend>
            <div className="grid sm:grid-cols-2 gap-2">
              <button type="button" onClick={() => set({ designService: false })}
                className={`text-left rounded-xl border-2 px-4 py-3 ${!cfg.designService ? "border-magenta bg-magenta/5" : "border-line bg-white"}`}>
                <span className="font-semibold text-sm block">Ich lade fertige Druckdaten hoch</span>
                <span className="text-xs text-muted">inkl. kostenlosem Datencheck</span>
              </button>
              <button type="button" onClick={() => set({ designService: true })}
                className={`text-left rounded-xl border-2 px-4 py-3 ${cfg.designService ? "border-magenta bg-magenta/5" : "border-line bg-white"}`}>
                <span className="font-semibold text-sm block">Printbude gestaltet für mich</span>
                <span className="text-xs text-muted">+ {euro(product.designPrice)} netto, inkl. 2 Korrekturen</span>
              </button>
            </div>
          </fieldset>
        )}
      </div>

      {/* Preisbox */}
      <aside className="lg:sticky lg:top-28 rounded-2xl bg-ink text-white p-6">
        <p className="text-sm text-white/60">{isBundle ? "Paketpreis" : `${cfg.quantity.toLocaleString("de-DE")} Stück`}</p>
        <p className="display text-4xl font-extrabold mt-1">{euro(net)}</p>
        <p className="text-sm text-white/60">netto · {euro(Math.round(net * (1 + VAT_RATE)))} inkl. 19 % MwSt.</p>
        <div className="my-5 border-t border-white/15" />
        <p className="text-sm"><span className="text-white/60">Voraussichtliche Lieferung:</span><br />
          <span className="font-semibold">{date.toLocaleDateString("de-DE", { weekday: "long", day: "2-digit", month: "long" })}</span></p>
        <button className="btn btn-primary w-full mt-6" onClick={() => { add(product.slug, cfg); setAdded(true); }}>
          In den Warenkorb
        </button>
        {added && (
          <button className="btn w-full mt-2 bg-white text-ink" onClick={() => router.push("/warenkorb")}>
            ✓ Hinzugefügt · Zum Warenkorb
          </button>
        )}
        <p className="text-xs text-white/50 mt-4">Druckdaten lädst Du nach der Bestellung hoch. Gedruckt wird erst nach bestandenem Datencheck.</p>
      </aside>
    </div>
  );
}
