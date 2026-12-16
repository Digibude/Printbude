"use client";
import Link from "next/link";
import { useCart } from "./CartContext";

export function CartButton() {
  const { items, ready } = useCart();
  return (
    <Link href="/warenkorb" className="btn btn-dark !py-2 !px-4 text-sm">
      Warenkorb
      <span className="inline-grid place-items-center min-w-6 h-6 rounded-full bg-magenta text-xs">
        {ready ? items.length : 0}
      </span>
    </Link>
  );
}
