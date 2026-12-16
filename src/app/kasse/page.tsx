"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useCart } from "@/components/CartContext";
import { cartLines, cartTotals } from "@/components/CartSummary";
import { euro } from "@/catalog/pricing";

export default function Checkout() {
  const { items, ready, clear } = useCart();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [b2b, setB2b] = useState(false);
  const [altShip, setAltShip] = useState(false);
  const [payment, setPayment] = useState("VORKASSE");
  const [me, setMe] = useState<Record<string, string | null> | null | undefined>(undefined);
  const formRef = useRef<HTMLFormElement>(null);
  const lines = cartLines(items);
  const t = cartTotals(items);

  // Eingeloggt? Dann Stammdaten einsetzen
  useEffect(() => {
    fetch("/api/konto/me").then((r) => r.json()).then(({ customer }) => {
      setMe(customer);
      if (!customer) return;
      if (customer.company) setB2b(true);
      setTimeout(() => {
        const f = formRef.current; if (!f) return;
        for (const [k, v] of Object.entries(customer)) {
          const el = f.elements.namedItem(k) as HTMLInputElement | null;
          if (el && v && !el.value) el.value = String(v);
        }
        const em = f.elements.namedItem("email") as HTMLInputElement | null;
        if (em) em.readOnly = true;
      }, 0);
    }).catch(() => setMe(null));
  }, []);
  const hasReuse = items.some((i) => i.reuseItemId);

  if (ready && lines.length === 0)
    return <div className="mx-auto max-w-3xl px-4 py-24 text-center"><p>Dein Warenkorb ist leer.</p><Link className="btn btn-primary mt-6" href="/sortiment">Zum Sortiment</Link></div>;

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true); setError("");
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    const res = await fetch("/api/orders", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ ...f, b2b, altShip, paymentMethod: payment, items: items.map((i) => ({ slug: i.slug, config: i.config, reuseItemId: i.reuseItemId })) }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) { setError(data.error || "Da ist etwas schiefgelaufen. Bitte versuche es erneut."); setBusy(false); return; }
    clear();
    window.location.href = data.redirect;
  }

  return (
    <form ref={formRef} onSubmit={submit} className="mx-auto max-w-6xl px-4 py-12 grid lg:grid-cols-[1fr_360px] gap-10 items-start">
      <div className="space-y-10">
        <h1 className="text-4xl font-extrabold">Kasse</h1>
        {me === null && (
          <p className={`rounded-xl p-4 text-sm ${hasReuse ? "bg-yellow/40 font-semibold" : "bg-card border border-line"}`}>
            {hasReuse ? "Damit wir Deine Druckdaten übernehmen können, melde Dich bitte an. " : "Schon einmal bestellt? "}
            <Link href="/konto/anmelden?next=/kasse" className="underline">Jetzt anmelden</Link>{hasReuse ? "" : " und Adresse automatisch übernehmen."}
          </p>
        )}
        {me && <p className="rounded-xl p-4 text-sm bg-card border border-line">Angemeldet als <b>{me.email}</b>. Deine gespeicherte Adresse ist eingesetzt.</p>}

        <section>
          <h2 className="text-xl font-bold mb-4">Rechnungsadresse</h2>
          <label className="flex items-center gap-2 mb-4 text-sm font-semibold">
            <input type="checkbox" checked={b2b} onChange={(e) => setB2b(e.target.checked)} /> Ich bestelle als Firma
          </label>
          <div className="grid sm:grid-cols-2 gap-4">
            {b2b && <F name="company" label="Firma" required />}
            {b2b && <F name="vatId" label="USt-IdNr. (optional)" />}
            <F name="firstName" label="Vorname" required autoComplete="given-name" />
            <F name="lastName" label="Nachname" required autoComplete="family-name" />
            <F name="street" label="Straße und Hausnummer" required className="sm:col-span-2" autoComplete="street-address" />
            <F name="zip" label="PLZ" required pattern="[0-9]{5}" autoComplete="postal-code" />
            <F name="city" label="Ort" required autoComplete="address-level2" />
            <F name="email" label="E-Mail" type="email" required autoComplete="email" />
            <F name="phone" label="Telefon (für Rückfragen zu Druckdaten)" type="tel" autoComplete="tel" />
          </div>
          <label className="flex items-center gap-2 mt-4 text-sm font-semibold">
            <input type="checkbox" checked={altShip} onChange={(e) => setAltShip(e.target.checked)} /> Abweichende Lieferadresse
          </label>
          {altShip && (
            <div className="grid sm:grid-cols-2 gap-4 mt-4">
              <F name="shipCompany" label="Firma (optional)" className="sm:col-span-2" />
              <F name="shipFirstName" label="Vorname" required />
              <F name="shipLastName" label="Nachname" required />
              <F name="shipStreet" label="Straße und Hausnummer" required className="sm:col-span-2" />
              <F name="shipZip" label="PLZ" required pattern="[0-9]{5}" />
              <F name="shipCity" label="Ort" required />
            </div>
          )}
          <p className="text-xs text-muted mt-3">Lieferung aktuell nur innerhalb Deutschlands.</p>
          <p className="text-xs text-muted mt-2">Wir nutzen Deine E-Mail-Adresse, um Dich an Nachbestellungen ähnlicher Produkte zu erinnern. Du kannst dem jederzeit widersprechen, z. B. über den Link in jeder Mail, ohne dass Dir andere als die Übermittlungskosten nach den Basistarifen entstehen.</p>
        </section>

        <section>
          <h2 className="text-xl font-bold mb-4">Zahlungsart</h2>
          <div className="space-y-2">
            <Pay id="VORKASSE" cur={payment} set={setPayment} title="Vorkasse per Überweisung" sub="Produktion startet nach Zahlungseingang." />
            <Pay id="MOLLIE" cur={payment} set={setPayment} title="PayPal, Kreditkarte, Klarna, SEPA" sub="Sichere Zahlung über Mollie. Produktion startet sofort." />
            {b2b && <Pay id="RECHNUNG" cur={payment} set={setPayment} title="Kauf auf Rechnung" sub="Für Firmenkunden, 14 Tage netto. Bonitätsprüfung vorbehalten." />}
          </div>
        </section>

        <section>
          <h2 className="text-xl font-bold mb-4">Hinweise zum Auftrag</h2>
          <textarea name="note" rows={3} className="input" placeholder="z. B. Größenverteilung bei Textil, Wunschtermin, Ansprechpartner" />
        </section>
      </div>

      <aside className="lg:sticky lg:top-28 rounded-2xl bg-card border border-line p-6">
        <h2 className="font-bold text-lg mb-3">Deine Bestellung</h2>
        <ul className="space-y-2 text-sm">
          {lines.map((l) => (
            <li key={l.item.id} className="flex justify-between gap-3">
              <span>{l.product.fixedPrice != null ? l.product.name : `${l.item.config.quantity.toLocaleString("de-DE")} × ${l.product.name}`}</span>
              <span className="whitespace-nowrap">{euro(l.net)}</span>
            </li>
          ))}
        </ul>
        <div className="border-t border-line my-3" />
        <div className="text-sm space-y-1">
          <div className="flex justify-between"><span>Netto</span><span>{euro(t.net)}</span></div>
          <div className="flex justify-between"><span>Versand</span><span>{t.shipping ? euro(t.shipping) : "kostenlos"}</span></div>
          <div className="flex justify-between"><span>MwSt.</span><span>{euro(t.vat)}</span></div>
          <div className="flex justify-between font-extrabold text-lg pt-2"><span>Gesamt</span><span>{euro(t.gross)}</span></div>
        </div>
        <label className="flex gap-2 text-xs mt-5">
          <input type="checkbox" required name="agb" className="mt-0.5" />
          <span>Ich habe die <Link href="/agb" className="underline" target="_blank">AGB</Link> und die <Link href="/datenschutz" className="underline" target="_blank">Datenschutzerklärung</Link> gelesen. Individuell angefertigte Drucksachen sind vom Widerrufsrecht ausgenommen.</span>
        </label>
        {error && <p className="text-sm text-red-700 bg-red-50 rounded-lg p-2 mt-3">{error}</p>}
        <button disabled={busy || !ready} className="btn btn-primary w-full mt-5">{busy ? "Wird gesendet …" : "Zahlungspflichtig bestellen"}</button>
      </aside>
    </form>
  );
}

function F({ label, className = "", ...rest }: React.InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return <div className={className}><label className="label">{label}{rest.required && " *"}</label><input className="input" {...rest} /></div>;
}

function Pay({ id, cur, set, title, sub }: { id: string; cur: string; set: (v: string) => void; title: string; sub: string }) {
  return (
    <label className={`flex gap-3 rounded-xl border-2 px-4 py-3 cursor-pointer ${cur === id ? "border-magenta bg-magenta/5" : "border-line bg-white"}`}>
      <input type="radio" name="pay" checked={cur === id} onChange={() => set(id)} className="mt-1" />
      <span><span className="font-semibold text-sm block">{title}</span><span className="text-xs text-muted">{sub}</span></span>
    </label>
  );
}
