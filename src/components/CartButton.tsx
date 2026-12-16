"use client";
import Link from "next/link";
import { useCart } from "./CartContext";

export function CartButton() {
  const { items, ready } = useCart();
  return (
    <Link href="/warenkorb" className="btn btn-dark !py-2 !px-4 text-sm">
      <span className="hidden sm:inline">Warenkorb</span>
      <svg className="sm:hidden" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-label="Warenkorb"><path d="M6 7h12l-1 13H7L6 7Z" /><path d="M9 7a3 3 0 0 1 6 0" /></svg>
      <span className="inline-grid place-items-center min-w-6 h-6 rounded-full bg-magenta text-xs">
        {ready ? items.length : 0}
      </span>
    </Link>
  );
}
