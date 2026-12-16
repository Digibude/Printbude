"use client";
import { createContext, useContext, useEffect, useState } from "react";
import type { ProductConfig } from "@/catalog/types";

export type CartItem = { id: string; slug: string; config: ProductConfig; reuseItemId?: string; reuseLabel?: string };
type Extra = { reuseItemId?: string; reuseLabel?: string };

type Ctx = {
  items: CartItem[];
  ready: boolean;
  add: (slug: string, config: ProductConfig, extra?: Extra) => void;
  remove: (id: string) => void;
  clear: () => void;
};

const CartCtx = createContext<Ctx | null>(null);
const KEY = "printbude_cart_v1";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setItems(JSON.parse(raw));
    } catch {}
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem(KEY, JSON.stringify(items));
  }, [items, ready]);

  return (
    <CartCtx.Provider
      value={{
        items,
        ready,
        add: (slug, config, extra) => setItems((s) => [...s, { id: crypto.randomUUID(), slug, config, ...extra }]),
        remove: (id) => setItems((s) => s.filter((i) => i.id !== id)),
        clear: () => setItems([]),
      }}
    >
      {children}
    </CartCtx.Provider>
  );
}

export function useCart() {
  const c = useContext(CartCtx);
  if (!c) throw new Error("useCart außerhalb des CartProvider");
  return c;
}
