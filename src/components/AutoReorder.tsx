"use client";
import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "./CartContext";
import type { ReorderLine } from "./ReorderButton";

/** Kommt der Kunde über den Link aus der Erinnerungsmail, landet die Position direkt im Warenkorb. */
export function AutoReorder({ line }: { line: ReorderLine }) {
  const { add, ready } = useCart();
  const router = useRouter();
  const done = useRef(false);
  useEffect(() => {
    if (!ready || done.current) return;
    done.current = true;
    add(line.slug, line.config, { reuseItemId: line.reuseItemId, reuseLabel: line.reuseLabel });
    router.replace("/warenkorb");
  }, [ready, add, line, router]);
  return <div className="rounded-xl bg-ink text-white p-4 text-sm">Wird in den Warenkorb gelegt …</div>;
}
