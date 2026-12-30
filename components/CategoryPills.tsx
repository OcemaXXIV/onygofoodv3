"use client";

import type { Category } from "@/lib/types";

export function CategoryPills({
  categories,
  value,
  onChange,
}: {
  categories: Category[];
  value: string | null;
  onChange: (categoryId: string | null) => void;
}) {
  const items = [{ id: null as string | null, name: "Tout" }, ...categories];

  return (
    <nav aria-label="Catégories" className="-mx-4 mt-6 flex gap-2 overflow-x-auto px-4 pb-2">
      {items.map((item) => {
        const active = item.id === value;
        return (
          <button
            key={item.id ?? "tous"}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(item.id)}
            className={`shrink-0 rounded-full border px-4 py-2 font-semibold transition ${
              active ? "border-vert bg-vert text-white" : "border-nuit/15 bg-white text-nuit"
            }`}
          >
            {item.name}
          </button>
        );
      })}
    </nav>
  );
}
