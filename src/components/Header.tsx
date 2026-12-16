import Link from "next/link";
import { categories } from "@/catalog/products";
import { Logo } from "./Logo";
import { CartButton } from "./CartButton";

export function Header() {
  return (
    <header className="sticky top-0 z-40 bg-paper/90 backdrop-blur border-b border-line">
      <div className="bg-ink text-white text-xs sm:text-sm">
        <div className="mx-auto max-w-7xl px-4 py-2 flex gap-6 justify-center sm:justify-between">
          <span>Gedruckt in eigener Produktion</span>
          <span className="hidden sm:inline">Kostenloser Datencheck bei jeder Bestellung</span>
          <span className="hidden md:inline">Versandkostenfrei ab 100 € netto</span>
        </div>
      </div>
      <div className="mx-auto max-w-7xl px-4 h-16 flex items-center gap-4 lg:gap-8">
        <Link href="/" aria-label="Printbude Startseite"><Logo className="!text-xl sm:!text-2xl" /></Link>
        <nav className="hidden lg:flex gap-6 text-sm font-semibold">
          {categories.map((c) => (
            <Link key={c.id} href={`/kategorie/${c.id}`} className="hover:text-magenta">
              {c.name}
            </Link>
          ))}
          <Link href="/gestaltung" className="hover:text-magenta">Gestaltungsservice</Link>
        </nav>
        <div className="ml-auto flex items-center gap-3 sm:gap-4">
          <Link href="/sortiment" className="lg:hidden text-sm font-semibold hidden sm:inline">Sortiment</Link>
          <Link href="/konto" className="text-sm font-semibold hover:text-magenta whitespace-nowrap"><span className="sm:hidden">Konto</span><span className="hidden sm:inline">Mein Konto</span></Link>
          <CartButton />
        </div>
      </div>
    </header>
  );
}
