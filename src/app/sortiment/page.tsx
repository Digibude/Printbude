import { categories, productsByCategory } from "@/catalog/products";
import { ProductCard } from "@/components/ProductCard";

export const metadata = { title: "Sortiment" };

export default function Sortiment() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-14 space-y-16">
      <h1 className="text-5xl font-extrabold">Sortiment</h1>
      {categories.map((c) => (
        <section key={c.id}>
          <h2 className="text-3xl font-extrabold">{c.name}</h2>
          <p className="text-muted">{c.claim}</p>
          <div className="mt-6 grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {productsByCategory(c.id).map((p) => <ProductCard key={p.slug} p={p} />)}
          </div>
        </section>
      ))}
    </div>
  );
}
