import Link from "next/link";
import { notFound } from "next/navigation";
import { getCategory, getProduct, products } from "@/catalog/products";
import { Configurator } from "@/components/Configurator";
import { ProductVisual } from "@/components/ProductVisual";
import { fromPrice } from "@/components/ProductCard";

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const p = getProduct((await params).slug);
  if (!p) return {};
  return { title: `${p.name} drucken`, description: `${p.teaser} ${p.description}`.slice(0, 160) };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = getProduct(slug);
  if (!p) notFound();
  const cat = getCategory(p.category)!;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    description: p.description,
    brand: { "@type": "Brand", name: "Printbude" },
    offers: { "@type": "AggregateOffer", priceCurrency: "EUR", lowPrice: (fromPrice(p) * 1.19 / 100).toFixed(2), availability: "https://schema.org/InStock" },
  };
  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <nav className="text-sm text-muted mb-6">
        <Link href="/" className="hover:text-ink">Start</Link> / <Link href={`/kategorie/${cat.id}`} className="hover:text-ink">{cat.name}</Link> / <span className="text-ink">{p.name}</span>
      </nav>
      <div className="grid md:grid-cols-2 gap-10 items-center mb-14">
        <ProductVisual visual={p.visual} className="rounded-3xl w-full" />
        <div>
          {p.badge && <span className="rounded-full bg-magenta text-white text-xs font-semibold px-3 py-1">{p.badge}</span>}
          <h1 className="mt-3 text-5xl font-extrabold">{p.name}</h1>
          <p className="mt-4 text-lg text-muted">{p.description}</p>
          <ul className="mt-6 space-y-2">
            {p.bullets.map((b) => <li key={b} className="flex gap-2"><span className="text-magenta font-bold">✓</span>{b}</li>)}
          </ul>
        </div>
      </div>
      <h2 className="text-3xl font-extrabold mb-6">{p.fixedPrice != null ? "Paket bestellen" : "Jetzt konfigurieren"}</h2>
      <Configurator product={p} />
    </div>
  );
}
