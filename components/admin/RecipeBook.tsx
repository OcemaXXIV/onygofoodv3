"use client";

import Link from "next/link";
import { useState } from "react";
import { fcfa } from "@/lib/format";
import { RecipeSheet, type RecipeData } from "./RecipeSheet";

export type Recipe = RecipeData & {
  name: string;
  code: string | null;
  price_fcfa: number;
  prep_time_minutes?: number | null;
  photo_url: string | null;
  is_available: boolean;
  is_featured: boolean;
  short_description: string | null;
  detailed_description: string | null;
  extra_info: string | null;
  sides_included: string | null;
  food_categories: { name: string } | null;
};

const card = "rounded-2xl border border-nuit/10 bg-white p-4 shadow-sm print:shadow-none";
const badge = "rounded-full px-2 py-0.5 text-xs font-semibold";

export function RecipeBook({ dishes, initialId, canEdit }: { dishes: Recipe[]; initialId?: string; canEdit: boolean }) {
  const [selected, setSelected] = useState(initialId);
  const [tab, setTab] = useState<"recette" | "client">("recette");
  const dish = dishes.find((d) => d.id === selected) ?? dishes[0];

  function select(id: string) {
    setSelected(id);
    // L'adresse garde le plat ouvert : un rechargement y revient.
    window.history.replaceState(null, "", `?plat=${id}`);
  }

  const photo = (d: Recipe, size: string) =>
    d.photo_url ? (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={d.photo_url} alt="" className={`${size} shrink-0 rounded-xl object-cover`} />
    ) : (
      <span aria-hidden className={`${size} grid shrink-0 place-items-center rounded-xl bg-fond text-xl`}>🍽️</span>
    );

  const text = (title: string, value: string | null) => (
    <div>
      <h3 className="text-xs font-bold uppercase text-nuit/50">{title}</h3>
      <p className="whitespace-pre-line">{value || <span className="text-nuit/50">Non renseigné.</span>}</p>
    </div>
  );

  return (
    <div className="grid items-start gap-4 lg:grid-cols-[18rem_1fr] print:block">
      <label className="label mt-0 lg:hidden print:hidden">Plat
        <select className="field" value={dish.id} onChange={(e) => select(e.target.value)}>
          {dishes.map((d) => <option key={d.id} value={d.id}>{d.code ? `${d.code} · ` : ""}{d.name}</option>)}
        </select>
      </label>

      <aside className="hidden overflow-hidden rounded-2xl border border-nuit/10 bg-white shadow-sm lg:sticky lg:top-4 lg:block print:hidden">
        <p className="flex items-center justify-between border-b border-nuit/10 bg-fond p-3 font-titre font-semibold">
          La carte <span className="rounded-full bg-nuit px-2 py-0.5 text-xs text-white">{dishes.length} plat{dishes.length > 1 ? "s" : ""}</span>
        </p>
        <ul className="max-h-[calc(100vh-8rem)] divide-y divide-nuit/10 overflow-y-auto">
          {dishes.map((d) => (
            <li key={d.id}>
              <button type="button" aria-current={d.id === dish.id || undefined} onClick={() => select(d.id)}
                className={`flex w-full gap-3 border-l-4 p-3 text-left ${d.id === dish.id ? "border-vert bg-vert/10" : "border-transparent"}`}>
                {photo(d, "size-10")}
                <span className="min-w-0 flex-1">
                  <span className="flex justify-between gap-2 text-xs font-bold"><span className="text-nuit/50">{d.code}</span><span className="text-vert">{fcfa(d.price_fcfa)}</span></span>
                  <span className="block font-semibold leading-snug">{d.name}</span>
                  <span className="text-xs text-nuit/60">{d.food_categories?.name}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </aside>

      <div className="min-w-0 space-y-3">
        <section className={card}>
          <div className="flex gap-3">
            {photo(dish, "size-16")}
            <div className="min-w-0">
              <p className="flex flex-wrap items-center gap-1.5">
                {dish.code && <span className="rounded-md bg-nuit px-2 py-0.5 text-xs font-bold text-white">{dish.code}</span>}
                <span className="text-sm text-nuit/60">{dish.food_categories?.name}</span>
                <span className={`${badge} ${dish.is_available ? "bg-vert/15" : "bg-red-100 text-red-700"}`}>{dish.is_available ? "● Disponible" : "Indisponible"}</span>
                {dish.is_featured && <span className={`${badge} bg-amber-100 text-amber-800`}>★ Mis en avant</span>}
              </p>
              <h2 className="text-xl font-bold leading-snug">{dish.name}</h2>
              <p className="text-sm"><strong className="text-vert">{fcfa(dish.price_fcfa)}</strong>{dish.prep_time_minutes ? ` · 🕒 ${dish.prep_time_minutes} min` : ""}</p>
            </div>
          </div>
          <div className="mt-3 flex flex-wrap gap-2 print:hidden">
            <button type="button" className="btn-light py-2" onClick={() => window.print()}>🖨️ Imprimer la fiche</button>
            {canEdit && <Link href={`/admin/plats/${dish.id}`} className="btn py-2 text-sm">✏️ Modifier le plat</Link>}
          </div>
          <p className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm font-semibold text-amber-900">🔒 Recette interne : visible par l&apos;équipe seulement</p>
          <div role="tablist" className="mt-3 flex gap-2 border-b border-nuit/10 print:hidden">
            {([["recette", "Recette et préparation"], ["client", "Fiche client"]] as const).map(([value, label]) => (
              <button key={value} type="button" role="tab" aria-selected={tab === value} onClick={() => setTab(value)}
                className={`border-b-2 px-3 py-2 text-sm font-semibold ${tab === value ? "border-vert" : "border-transparent text-nuit/60"}`}>
                {label}
              </button>
            ))}
          </div>
        </section>

        {/* La fiche reste en place quand on change d'onglet : les coches sont conservées. */}
        <div hidden={tab !== "recette"}><RecipeSheet dish={dish} /></div>
        {tab === "client" && (
          <section className={`${card} space-y-4`}>
            <p className="inline-block rounded-lg bg-vert/15 px-3 py-1 text-sm font-semibold">Ce que voient les clients</p>
            {text("Description courte", dish.short_description)}
            {text("Description détaillée", dish.detailed_description)}
            {text("Allergènes", dish.allergens)}
            {text("Informations complémentaires", dish.extra_info)}
            {text("Accompagnement inclus", dish.sides_included)}
          </section>
        )}
      </div>
    </div>
  );
}
