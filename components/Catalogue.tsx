"use client";

import { useState } from "react";
import { useCity } from "@/lib/city";
import type { Category, City, Dish } from "@/lib/types";
import { CategoryPills } from "./CategoryPills";
import { CitySelector } from "./CitySelector";
import { DishCard } from "./DishCard";

export function Catalogue({
  cities,
  categories,
  dishes,
  title,
}: {
  /** Sur l'accueil, la ville est dans l'en-tête et un titre précède les plats. */
  title?: string;
  cities: City[];
  categories: Category[];
  dishes: Dish[];
}) {
  const [cityId, selectCity] = useCity(cities);
  const [categoryId, setCategoryId] = useState<string | null>(null);

  const visible = categoryId ? dishes.filter((d) => d.category_id === categoryId) : dishes;

  return (
    <>
      {!title && <CitySelector cities={cities} value={cityId} onChange={selectCity} />}
      <CategoryPills categories={categories} value={categoryId} onChange={setCategoryId} />
      <h2 className={title ? "mt-4 text-xl font-bold" : "sr-only"}>{title ?? "Plats"}</h2>
      {visible.length === 0 ? (
        <p className="mt-3 rounded-2xl bg-white p-6 text-center">Aucun plat disponible pour le moment.</p>
      ) : (
        <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((dish) => (
            <DishCard key={dish.id} dish={dish} />
          ))}
        </div>
      )}
    </>
  );
}
