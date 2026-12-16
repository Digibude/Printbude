import Link from "next/link";
import { redirect } from "next/navigation";
import { currentCustomer } from "@/lib/customer";
import { db } from "@/lib/db";
import { getProduct } from "@/catalog/products";
import { euro, itemNet, validateConfig } from "@/catalog/pricing";
import type { ProductConfig } from "@/catalog/types";
import { ORDER_STATUS } from "@/lib/orders";
import { ProductVisual } from "@/components/ProductVisual";
import { ReorderButton, type ReorderLine } from "@/components/ReorderButton";
import { ProfileForm } from "./ProfileForm";
import { AutoReorder } from "@/components/AutoReorder";
import { isOptedOut } from "@/lib/optout";
import { logout, toggleReminders } from "./actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Mein Konto", robots: { index: false } };

export default async function Account({ searchParams }: { searchParams: Promise<{ nachbestellen?: string }> }) {
  const sp = await searchParams;
  const c = await currentCustomer();
  if (!c) redirect("/konto/anmelden");
  const orders = await db.order.findMany({
    where: { email: c.email },
    orderBy: { createdAt: "desc" },
    include: { items: { include: { files: { select: { id: true } } } } },
  });

  // Jede Position gegen den AKTUELLEN Katalog prüfen
  const view = orders.map((o) => {
    const items = o.items.map((it) => {
      const product = getProduct(it.productSlug);
      let line: ReorderLine | null = null;
      let currentNet: number | null = null;
      if (product) {
        try {
          const cfg = validateConfig(product, JSON.parse(it.config) as ProductConfig);
          // Mit eigenen Daten nachbestellen: Gestaltung fällt weg, Dateien werden übernommen
          const reuse = it.files.length > 0 && it.dataStatus !== "ABGELEHNT" && o.status !== "STORNIERT";
          if (reuse) cfg.designService = false;
          line = { slug: product.slug, config: cfg, reuseItemId: reuse ? it.id : undefined, reuseLabel: reuse ? `Druckdaten aus ${o.number}` : undefined };
          currentNet = itemNet(product, cfg);
        } catch { /* Produkt geändert: neu konfigurieren */ }
      }
      return { it, product, line, currentNet };
    });
    return { o, items, lines: items.flatMap((x) => (x.line ? [x.line] : [])) };
  });

  const autoLine = sp.nachbestellen ? view.flatMap((v) => v.items).find((x) => x.it.id === sp.nachbestellen)?.line : null;
  const optedOut = await isOptedOut(c.email);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      {autoLine && <div className="mb-6"><AutoReorder line={autoLine} /></div>}
      {sp.nachbestellen && !autoLine && <p className="mb-6 rounded-xl bg-yellow/40 p-4 text-sm">Dieses Produkt hat sich inzwischen geändert. Bitte konfiguriere es neu, Deine Aufträge findest Du unten.</p>}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-muted">Mein Printbude</p>
          <h1 className="text-4xl font-extrabold">Hallo{c.firstName ? ` ${c.firstName}` : ""}!</h1>
          <p className="text-muted">{c.email}</p>
        </div>
        <form action={logout}><button className="text-sm underline">Abmelden</button></form>
      </div>

      <div className="grid lg:grid-cols-[1fr_380px] gap-10 mt-10 items-start">
        <section>
          <h2 className="text-2xl font-extrabold mb-4">Meine Aufträge</h2>
          {view.length === 0 && (
            <div className="rounded-2xl bg-card border border-line p-8 text-center">
              <p>Noch keine Aufträge mit dieser E-Mail-Adresse.</p>
              <Link href="/sortiment" className="btn btn-primary mt-5">Zum Sortiment</Link>
            </div>
          )}
          <ul className="space-y-5">
            {view.map(({ o, items, lines }) => (
              <li key={o.id} className="rounded-2xl bg-card border border-line overflow-hidden">
                <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 bg-paper border-b border-line">
                  <div>
                    <p className="font-bold">{o.number}</p>
                    <p className="text-xs text-muted">{o.createdAt.toLocaleDateString("de-DE")} · {euro(o.grossTotal)} brutto · {ORDER_STATUS[o.status]}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Link href={`/auftrag/${o.uploadToken}`} className="btn btn-ghost !py-2 !px-4 text-sm">Details</Link>
                    {lines.length > 1 && <ReorderButton lines={lines} label="Alles nochmal bestellen" variant="primary" />}
                  </div>
                </div>
                <ul className="divide-y divide-line">
                  {items.map(({ it, product, line, currentNet }) => (
                    <li key={it.id} className="flex flex-wrap sm:flex-nowrap gap-4 p-5">
                      {product && <ProductVisual visual={product.visual} className="w-16 h-14 sm:w-20 sm:h-16 rounded-lg shrink-0" />}
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold">{it.quantity > 1 ? `${it.quantity.toLocaleString("de-DE")} × ` : ""}{it.productName}</p>
                        <p className="text-xs text-muted mt-0.5">{it.configLabel}</p>
                        {line?.reuseItemId && <p className="text-xs mt-1 text-green-800">✓ Druckdaten liegen vor ({it.files.length} Datei{it.files.length > 1 ? "en" : ""}) und werden übernommen</p>}
                        {line && currentNet !== null && currentNet !== it.netPrice && (
                          <p className="text-xs mt-1 text-muted">Damals {euro(it.netPrice)}, heute {euro(currentNet)} netto</p>
                        )}
                      </div>
                      <div className="w-full sm:w-auto shrink-0 self-center [&_.btn]:w-full sm:[&_.btn]:w-auto">
                        {line
                          ? <ReorderButton lines={[line]} label="Nochmal bestellen" />
                          : product
                            ? <Link href={`/produkt/${product.slug}`} className="text-sm underline">Neu konfigurieren</Link>
                            : <span className="text-xs text-muted">nicht mehr im Sortiment</span>}
                      </div>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </section>

        <aside className="rounded-2xl bg-card border border-line p-6 lg:sticky lg:top-28">
          <h2 className="text-xl font-extrabold mb-1">Rechnungsadresse</h2>
          <p className="text-sm text-muted mb-5">Wird an der Kasse automatisch eingesetzt.</p>
          <form action={toggleReminders} className="mb-6 rounded-xl bg-paper p-4 text-sm">
            <input type="hidden" name="off" value={optedOut ? "0" : "1"} />
            <p className="font-semibold">Nachbestell-Erinnerungen: {optedOut ? "aus" : "an"}</p>
            <p className="text-muted text-xs mt-1">Wir melden uns, wenn Dein Vorrat zur Neige gehen könnte. Etwa 2 bis 4 Mails im Jahr.</p>
            <button className="underline text-xs mt-2">{optedOut ? "Wieder einschalten" : "Ausschalten"}</button>
          </form>
          <ProfileForm c={{ company: c.company, vatId: c.vatId, firstName: c.firstName, lastName: c.lastName, street: c.street, zip: c.zip, city: c.city, phone: c.phone }} />
        </aside>
      </div>
    </div>
  );
}
