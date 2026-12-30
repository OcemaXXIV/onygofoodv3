"use client";

import Image from "next/image";
import Link from "next/link";
import { addToCart } from "@/lib/cart";
import { fcfa } from "@/lib/format";
import type { Dish } from "@/lib/types";

export function DishCard({ dish }: { dish: Dish }) {
  return (
    <article className="relative flex gap-3 rounded-2xl bg-white p-3 shadow-sm">
      <div className="relative size-28 shrink-0 overflow-hidden rounded-xl bg-nuit/5">
        {dish.photo_url && <Image src={dish.photo_url} alt="" fill unoptimized sizes="112px" className="object-cover" />}
      </div>
      <div className="min-w-0 flex-1 pr-10">
        <h3 className="font-semibold leading-snug">
          {/* Toute la carte ouvre la fiche */}
          <Link href={`/plats/${dish.id}`} className="after:absolute after:inset-0">{dish.name}</Link>
        </h3>
        <p className="mt-1 font-titre font-bold text-vert">{fcfa(dish.price_fcfa)}</p>
        {dish.is_featured && <span className="mt-1 inline-block rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800">Le plus populaire</span>}
      </div>
      <button
        type="button"
        aria-label={`Ajouter ${dish.name} au panier`}
        onClick={() => addToCart({ dishId: dish.id, name: dish.name, price: dish.price_fcfa, photo: dish.photo_url })}
        className="absolute bottom-3 right-3 z-10 grid size-10 place-items-center rounded-full bg-vert text-2xl text-white active:scale-90"
      >
        +
      </button>
    </article>
  );
}
