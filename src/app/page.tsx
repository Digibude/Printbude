import Link from "next/link";
import { categories, products, productsByCategory } from "@/catalog/products";
import { ProductCard } from "@/components/ProductCard";
import { ProductVisual } from "@/components/ProductVisual";

const usps = [
  { t: "Eigene Produktion", d: "Kein Zwischenhändler. Wir drucken selbst und wissen jederzeit, wo Dein Auftrag steht." },
  { t: "Gratis Datencheck", d: "Jede Datei wird von einem Menschen geprüft, bevor sie in die Maschine geht." },
  { t: "Gestaltung ab 49 €", d: "Keine Druckdaten? Unsere Designer gestalten Dein Produkt direkt mit." },
  { t: "Express & Overnight", d: "Wenn es brennt: Produktion in 1 Werktag für viele Drucksachen." },
];

const steps = [
  { n: "01", t: "Konfigurieren", d: "Format, Papier, Menge wählen. Der Preis steht sofort fest, ohne Überraschung." },
  { n: "02", t: "Daten hochladen oder gestalten lassen", d: "Nach der Bestellung lädst Du Deine PDF hoch. Oder wir gestalten für Dich." },
  { n: "03", t: "Wir drucken und liefern", d: "Nach dem Datencheck geht es in Produktion. Du siehst jeden Status live." },
];

export default function Home() {
  const bestseller = products.filter((p) => ["visitenkarten", "flyer", "plakate", "rollup", "aufkleber", "t-shirts", "pvc-banner", "broschueren"].includes(p.slug));
  const bundles = productsByCategory("pakete");
  return (
    <>
      {/* HERO */}
      <section className="mx-auto max-w-7xl px-4 pt-14 pb-20 grid lg:grid-cols-2 gap-12 items-center">
        <div>
          <p className="reg-mark ml-4 text-sm font-semibold uppercase tracking-widest text-magenta">Druckerei + Agentur</p>
          <h1 className="mt-4 text-5xl sm:text-6xl lg:text-7xl font-extrabold leading-[0.95]">
            Gedruckt.<br />Gestaltet.<br /><span className="text-magenta">Geliefert.</span>
          </h1>
          <p className="mt-6 text-lg text-muted max-w-xl">
            Die Onlinedruckerei mit eigener Agentur im Haus. Du bringst fertige Daten oder nur die Idee, wir machen den Rest. In eigener Produktion.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/sortiment" className="btn btn-primary">Jetzt konfigurieren</Link>
            <Link href="/kategorie/pakete" className="btn btn-ghost">Agentur-Pakete ansehen</Link>
          </div>
          <p className="mt-6 text-sm text-muted">Visitenkarten ab 20,90 € · Flyer ab 11,30 € · Rollup ab 79 € (netto)</p>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <ProductVisual visual="poster" className="rounded-3xl row-span-2 h-full w-full object-cover" />
          <ProductVisual visual="card" className="rounded-3xl w-full" />
          <ProductVisual visual="shirt" className="rounded-3xl w-full" />
        </div>
      </section>

      {/* USP */}
      <section className="border-y border-line bg-card">
        <div className="mx-auto max-w-7xl px-4 py-10 grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {usps.map((u) => (
            <div key={u.t}>
              <h3 className="font-bold text-lg">{u.t}</h3>
              <p className="text-sm text-muted mt-1">{u.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* KATEGORIEN */}
      <section className="mx-auto max-w-7xl px-4 pt-20">
        <h2 className="text-4xl font-extrabold">Was darf es sein?</h2>
        <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {categories.map((c, i) => (
            <Link key={c.id} href={`/kategorie/${c.id}`}
              className={`rounded-2xl p-6 min-h-44 flex flex-col justify-between hover:scale-[1.01] transition ${["bg-ink text-white", "bg-magenta text-white", "bg-cyan text-white", "bg-yellow"][i]}`}>
              <h3 className="text-2xl font-extrabold">{c.name}</h3>
              <p className="text-sm opacity-90">{c.claim} →</p>
            </Link>
          ))}
        </div>
      </section>

      {/* BESTSELLER */}
      <section className="mx-auto max-w-7xl px-4 pt-20">
        <div className="flex items-end justify-between">
          <h2 className="text-4xl font-extrabold">Bestseller</h2>
          <Link href="/sortiment" className="text-sm font-semibold hover:text-magenta">Ganzes Sortiment →</Link>
        </div>
        <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {bestseller.map((p) => <ProductCard key={p.slug} p={p} />)}
        </div>
      </section>

      {/* AGENTUR-PAKETE */}
      <section className="mt-24 bg-ink text-white">
        <div className="mx-auto max-w-7xl px-4 py-20">
          <p className="text-sm font-semibold uppercase tracking-widest text-yellow">Was andere Druckereien nicht können</p>
          <h2 className="mt-3 text-4xl sm:text-5xl font-extrabold max-w-3xl">Ein Paket. Gestaltung und Druck. Ein Ansprechpartner.</h2>
          <p className="mt-4 text-white/70 max-w-2xl">Statt fünf Dienstleister zu koordinieren, bekommst Du von uns den kompletten Auftritt: gestaltet von unseren Designern, gedruckt in unserer Produktion, auf Wunsch inklusive Social-Media-Grafiken.</p>
          <div className="mt-10 grid md:grid-cols-3 gap-5">
            {bundles.map((p) => (
              <Link key={p.slug} href={`/produkt/${p.slug}`} className="rounded-2xl bg-white/5 border border-white/10 p-6 hover:bg-white/10 transition">
                <h3 className="text-2xl font-bold">{p.name}</h3>
                <p className="text-white/70 text-sm mt-2">{p.teaser}</p>
                <ul className="mt-4 space-y-1 text-sm text-white/80">
                  {p.bullets.slice(0, 4).map((b) => <li key={b}>✓ {b}</li>)}
                </ul>
                <p className="mt-6 text-2xl font-extrabold">{(p.fixedPrice! / 100).toLocaleString("de-DE")} € <span className="text-sm font-normal text-white/60">netto</span></p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* SO FUNKTIONIERT'S */}
      <section className="mx-auto max-w-7xl px-4 pt-20">
        <h2 className="text-4xl font-extrabold">So einfach geht&apos;s</h2>
        <div className="mt-8 grid md:grid-cols-3 gap-5">
          {steps.map((s) => (
            <div key={s.n} className="rounded-2xl border border-line bg-card p-6">
              <span className="display text-5xl font-extrabold text-magenta">{s.n}</span>
              <h3 className="mt-3 text-xl font-bold">{s.t}</h3>
              <p className="mt-2 text-sm text-muted">{s.d}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
