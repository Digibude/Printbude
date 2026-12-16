"use client";
import { useRouter } from "next/navigation";
import type { ProductConfig } from "@/catalog/types";
import { useCart } from "./CartContext";

export type ReorderLine = { slug: string; config: ProductConfig; reuseItemId?: string; reuseLabel?: string };

export function ReorderButton({ lines, label, variant = "dark" }: { lines: ReorderLine[]; label: string; variant?: "dark" | "ghost" | "primary" }) {
  const { add } = useCart();
  const router = useRouter();
  if (lines.length === 0) return null;
  return (
    <button type="button" className={`btn btn-${variant} !py-2 !px-4 text-sm`}
      onClick={() => { lines.forEach((l) => add(l.slug, l.config, { reuseItemId: l.reuseItemId, reuseLabel: l.reuseLabel })); router.push("/warenkorb"); }}>
      {label}
    </button>
  );
}
