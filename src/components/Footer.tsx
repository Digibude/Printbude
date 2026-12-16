import Link from "next/link";
import { categories } from "@/catalog/products";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="bg-ink text-white/80 mt-24">
      <div className="mx-auto max-w-7xl px-4 py-14 grid gap-10 md:grid-cols-4 text-sm">
        <div>
          <Logo className="text-white" />
          <p className="mt-4 max-w-xs">Druckerei und Agentur in einem. Wir gestalten, drucken und liefern. Ein Ansprechpartner, kein Pingpong.</p>
        </div>
        <div>
          <h3 className="text-white font-semibold mb-3">Sortiment</h3>
          <ul className="space-y-2">
            {categories.map((c) => (
              <li key={c.id}><Link href={`/kategorie/${c.id}`} className="hover:text-white">{c.name}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="text-white font-semibold mb-3">Service</h3>
          <ul className="space-y-2">
            <li><Link href="/gestaltung" className="hover:text-white">Gestaltungsservice</Link></li>
            <li><Link href="/druckdaten" className="hover:text-white">Druckdaten-Leitfaden</Link></li>
            <li><Link href="/warenkorb" className="hover:text-white">Warenkorb</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="text-white font-semibold mb-3">Rechtliches</h3>
          <ul className="space-y-2">
            <li><Link href="/impressum" className="hover:text-white">Impressum</Link></li>
            <li><Link href="/agb" className="hover:text-white">AGB</Link></li>
            <li><Link href="/datenschutz" className="hover:text-white">Datenschutz</Link></li>
            <li><Link href="/widerruf" className="hover:text-white">Widerrufsbelehrung</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 text-xs text-white/50 py-5 text-center">
        Alle Preise zzgl. MwSt., sofern nicht anders angegeben. © {new Date().getFullYear()} Printbude
        <span className="mx-2">·</span>
        Ein Projekt von{" "}
        <a href="https://digital-bude.de" className="text-white/80 underline underline-offset-2 hover:text-white">digitalbude</a>
        , Agentur für Social Media, Web und Employer Branding
      </div>
    </footer>
  );
}
