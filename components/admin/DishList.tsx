"use client";

import Link from "next/link";
import { useState } from "react";
import { deleteDish, duplicateDish, updateDishQuick } from "@/lib/admin/actions";
import { fcfa } from "@/lib/format";
import { useAction } from "./useAction";

export type DishRow = {
  id: string;
  name: string;
  code: string | null;
  price_fcfa: number;
  photo_url: string | null;
  is_available: boolean;
  is_featured: boolean;
  food_categories: { name: string } | null;
};

function Row({ dish }: { dish: DishRow }) {
  const [price, setPrice] = useState(String(dish.price_fcfa));
  const { pending, error, run } = useAction();

  return (
    <li className="rounded-2xl border border-nuit/10 bg-white p-3 shadow-sm">
      <div className="flex gap-3">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {dish.photo_url ? <img src={dish.photo_url} alt="" className="size-20 rounded-xl object-cover" /> : <div className="size-20 shrink-0 rounded-xl bg-fond" />}
        <div className="min-w-0 flex-1">
          <p className="font-titre font-semibold">
            {dish.code && <span className="mr-2 rounded bg-nuit px-2 py-0.5 text-xs text-white">{dish.code}</span>}
            {dish.name} {dish.is_featured && <span title="Mis en avant">⭐</span>}
          </p>
          <p>{fcfa(dish.price_fcfa)}</p>
          <p className={`mt-1 inline-block rounded px-2 text-xs font-bold ${dish.is_available ? "bg-emerald-100 text-emerald-800" : "bg-red-100 text-red-700"}`}>
            {dish.is_available ? "DISPONIBLE" : "ÉPUISÉ"}
          </p>
        </div>
        <div className="flex flex-col items-end justify-between">
          <Link href={`/admin/plats/${dish.id}`} aria-label={`Modifier ${dish.name}`} className="grid size-9 place-items-center text-lg">✏️</Link>
          <button type="button" role="switch" aria-checked={dish.is_available} aria-label={`Disponibilité de ${dish.name}`} disabled={pending}
            onClick={() => run(() => updateDishQuick(dish.id, { is_available: !dish.is_available }))}
            className={`h-7 w-12 rounded-full p-1 transition ${dish.is_available ? "bg-vert" : "bg-nuit/20"}`}>
            <span className={`block size-5 rounded-full bg-white transition ${dish.is_available ? "translate-x-5" : ""}`} />
          </button>
        </div>
      </div>
      {error && <p role="alert" className="mt-2 text-sm font-semibold text-red-700">{error}</p>}
      <details className="mt-2 text-sm">
        <summary className="cursor-pointer font-semibold text-vert">Plus · {dish.food_categories?.name ?? "Sans catégorie"}</summary>
        <form onSubmit={(e) => { e.preventDefault(); run(() => updateDishQuick(dish.id, { price_fcfa: price === "" ? -1 : Number(price) })); }} className="mt-2 flex items-center gap-2">
          <input aria-label={`Prix de ${dish.name}`} type="number" min={0} step={1} value={price} onChange={(e) => setPrice(e.target.value)} className="w-28 rounded-lg border border-nuit/15 px-2 py-1" />
          FCFA <button className="btn-light" disabled={pending || price === String(dish.price_fcfa)}>Changer le prix</button>
        </form>
        <div className="mt-2 flex gap-2">
          <button type="button" className="btn-light" disabled={pending} onClick={() => run(() => duplicateDish(dish.id))}>Dupliquer</button>
          <button type="button" className="btn-light text-red-700" disabled={pending}
            onClick={() => confirm(`Supprimer « ${dish.name} » ?`) && run(() => deleteDish(dish.id))}>Supprimer</button>
        </div>
      </details>
    </li>
  );
}

export function DishList({ dishes }: { dishes: DishRow[] }) {
  const [category, setCategory] = useState<string | null>(null);
  if (!dishes.length) return <p className="rounded-2xl bg-white p-6 text-center">Aucun plat.</p>;
  const categories = [...new Set(dishes.map((d) => d.food_categories?.name ?? "Sans catégorie"))].sort();
  const visible = category ? dishes.filter((d) => (d.food_categories?.name ?? "Sans catégorie") === category) : dishes;

  return (
    <>
      <div className="-mx-4 mb-3 flex gap-2 overflow-x-auto px-4 pb-1">
        {[null, ...categories].map((name) => (
          <button key={name ?? "tous"} type="button" aria-pressed={category === name} onClick={() => setCategory(name)}
            className={`shrink-0 rounded-full border px-4 py-2 text-sm font-semibold ${category === name ? "border-nuit bg-nuit text-white" : "border-nuit/15 bg-white"}`}>
            {name ?? `Tous (${dishes.length})`}
          </button>
        ))}
      </div>
      {/* La clé inclut le prix : le champ se réinitialise quand la base change. */}
      <ul className="grid items-start gap-3 lg:grid-cols-2">{visible.map((d) => <Row key={`${d.id}-${d.price_fcfa}`} dish={d} />)}</ul>
    </>
  );
}
