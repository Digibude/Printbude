import type { MetadataRoute } from "next";
import { categories, products } from "@/catalog/products";
export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  return [
    { url: base, priority: 1 },
    { url: `${base}/sortiment` },
    { url: `${base}/gestaltung` },
    { url: `${base}/druckdaten` },
    ...categories.map((c) => ({ url: `${base}/kategorie/${c.id}`, priority: 0.8 })),
    ...products.map((p) => ({ url: `${base}/produkt/${p.slug}`, priority: 0.9 })),
  ];
}
