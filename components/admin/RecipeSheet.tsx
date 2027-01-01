"use client";

import { useState } from "react";
import { scaleQuantity } from "@/lib/quantity";

export type RecipeData = {
  id: string;
  allergens: string | null;
  food_dish_ingredients: { ingredient_name: string; quantity_text: string | null; sort_order: number }[];
  food_dish_steps: { step_number: number; instruction: string; photo_url: string | null }[];
};

const card = "min-w-0 rounded-2xl border border-nuit/10 bg-white p-4 shadow-sm print:shadow-none";

/** Ingrédients et étapes à cocher. Les coches servent pendant la préparation : elles ne sont pas enregistrées. */
export function RecipeSheet({ dish, servings = 1 }: { dish: RecipeData; servings?: number }) {
  const [portions, setPortions] = useState<Record<string, number>>({});
  const [checked, setChecked] = useState<Record<string, string[]>>({});
  const factor = portions[dish.id] ?? servings;
  const done = checked[dish.id] ?? [];
  const toggle = (key: string) => setChecked({ ...checked, [dish.id]: done.includes(key) ? done.filter((k) => k !== key) : [...done, key] });

  const ingredients = [...dish.food_dish_ingredients].sort((a, b) => a.sort_order - b.sort_order);
  const steps = [...dish.food_dish_steps].sort((a, b) => a.step_number - b.step_number);
  const ready = ingredients.filter((_, i) => done.includes(`i${i}`)).length;
  const progress = steps.length ? Math.round((steps.filter((s) => done.includes(`s${s.step_number}`)).length / steps.length) * 100) : 0;
  const options = [...new Set([1, 2, 4, 10, servings])].sort((a, b) => a - b);

  return (
    <div className="@container">
      {dish.allergens && <p className="mb-3 rounded-xl border border-red-200 bg-red-50 p-3 font-semibold text-red-700">Allergènes : {dish.allergens}</p>}
      {done.length > 0 && (
        <button type="button" className="mb-2 text-sm font-semibold underline print:hidden" onClick={() => setChecked({ ...checked, [dish.id]: [] })}>Tout décocher</button>
      )}
      <div className="grid items-start gap-3 @3xl:grid-cols-[5fr_7fr]">
        <section className={card}>
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="font-bold">Ingrédients et quantités</h2>
              <p className="text-xs text-nuit/60">{ready}/{ingredients.length} préparés</p>
            </div>
            <span className="rounded-lg bg-vert/15 px-2 py-1 text-sm font-bold">{factor} portion{factor > 1 ? "s" : ""}</span>
          </div>
          <div role="group" aria-label="Portions" className="mt-3 flex gap-1 rounded-xl bg-fond p-1 print:hidden">
            {options.map((n) => (
              <button key={n} type="button" aria-pressed={factor === n} onClick={() => setPortions({ ...portions, [dish.id]: n })}
                className={`flex-1 rounded-lg py-1.5 text-sm font-bold ${factor === n ? "bg-nuit text-white" : ""}`}>
                {n}×
              </button>
            ))}
          </div>
          {ingredients.length === 0 && <p className="mt-3 text-nuit/60">Non renseignés.</p>}
          <ul className="mt-2 divide-y divide-nuit/10">
            {ingredients.map((ing, i) => {
              const quantity = ing.quantity_text ? scaleQuantity(ing.quantity_text, factor) : null;
              const ticked = done.includes(`i${i}`);
              return (
                <li key={i}>
                  <label className="flex cursor-pointer items-center gap-3 py-2.5">
                    <input type="checkbox" className="size-5 shrink-0 accent-vert" checked={ticked} onChange={() => toggle(`i${i}`)} />
                    <span className={`min-w-0 flex-1 ${ticked ? "text-nuit/50 line-through" : ""}`}>{ing.ingredient_name}</span>
                    {quantity && (
                      <span className="rounded-md bg-vert/15 px-2 py-0.5 text-right text-sm font-bold">
                        {quantity.text}
                        {!quantity.scaled && <span className="block text-xs font-normal">non multiplié</span>}
                      </span>
                    )}
                  </label>
                </li>
              );
            })}
          </ul>
        </section>

        <section className={card}>
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-bold">Étapes de préparation</h2>
            <span className="text-sm font-bold text-vert">{progress}%</span>
          </div>
          <div aria-hidden className="mt-2 h-2 overflow-hidden rounded-full bg-fond print:hidden">
            <div className="h-full rounded-full bg-vert transition-all" style={{ width: `${progress}%` }} />
          </div>
          {steps.length === 0 && <p className="mt-3 text-nuit/60">Non renseignée.</p>}
          <ol className="mt-3 space-y-2">
            {steps.map((s, i) => {
              const ticked = done.includes(`s${s.step_number}`);
              return (
                <li key={s.step_number} className={`rounded-xl border p-3 ${ticked ? "border-vert/40 bg-vert/10" : "border-nuit/10 bg-fond"}`}>
                  <label className="flex cursor-pointer items-start gap-3">
                    <input type="checkbox" className="mt-1 size-5 shrink-0 accent-vert" checked={ticked} onChange={() => toggle(`s${s.step_number}`)} />
                    <span className="min-w-0 flex-1">
                      <span className="block text-xs font-bold uppercase text-nuit/50">Étape {i + 1}</span>
                      <span className={ticked ? "text-nuit/50 line-through" : ""}>{s.instruction}</span>
                    </span>
                  </label>
                  {s.photo_url && (
                    <a href={s.photo_url} target="_blank" rel="noreferrer" className="mt-2 block pl-8">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={s.photo_url} alt={`Étape ${i + 1}`} className="max-h-64 rounded-xl object-contain" />
                    </a>
                  )}
                </li>
              );
            })}
          </ol>
          {progress === 100 && <p role="status" className="mt-3 rounded-xl bg-vert/15 p-3 text-sm font-semibold">✓ Préparation terminée : le plat est prêt à être dressé.</p>}
        </section>
      </div>
    </div>
  );
}
