"use client";

import Link from "next/link";
import { useCart } from "@/lib/cart";
import { fcfa } from "@/lib/format";

export function CartBar() {
  const { count, total } = useCart();
  if (!count) return null;
  return (
    <div className="pointer-events-none fixed inset-x-0 z-30 bottom-[calc(5rem+env(safe-area-inset-bottom))] p-4 pc:bottom-0 pc:left-56">
      <Link href="/panier" className="pointer-events-auto mx-auto flex max-w-md justify-between rounded-2xl bg-vert px-5 py-4 font-titre font-semibold text-white shadow-lg">
        <span>Voir le panier ({count})</span>
        <span>{fcfa(total)}</span>
      </Link>
    </div>
  );
}
