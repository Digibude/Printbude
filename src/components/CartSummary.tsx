"use client";
import { getProduct } from "@/catalog/products";
import { configLabel, itemNet, totals } from "@/catalog/pricing";
import type { CartItem } from "./CartContext";

export function cartLines(items: CartItem[]) {
  return items.flatMap((i) => {
    const p = getProduct(i.slug);
    if (!p) return [];
    return [{ item: i, product: p, net: itemNet(p, i.config), label: configLabel(p, i.config), bulky: !!p.bulky }];
  });
}

export function cartTotals(items: CartItem[]) {
  return totals(cartLines(items));
}
