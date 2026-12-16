import { notFound } from "next/navigation";
import { categories, getCategory, productsByCategory } from "@/catalog/products";
import { ProductCard } from "@/components/ProductCard";

export function generateStaticParams() {
  return categories.map((c) => ({ id: c.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const c = getCategory((await params).id);
  return { title: c ? `${c.name} online drucken` : "Kategorie", description: c?.claim };
}

export default async function CategoryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const c = getCategory(id);
  if (!c) notFound();
  const list = productsByCategory(id);
  return (
    <div className="mx-auto max-w-7xl px-4 py-14">
      <h1 className="text-5xl font-extrabold">{c.name}</h1>
      <p className="text-muted mt-2 text-lg">{c.claim}</p>
      <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {list.map((p) => <ProductCard key={p.slug} p={p} />)}
      </div>
    </div>
  );
}
