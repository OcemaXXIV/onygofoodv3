"use client";

import type { City } from "@/lib/types";

export function CitySelector({
  cities,
  value,
  onChange,
}: {
  cities: City[];
  value: string;
  onChange: (cityId: string) => void;
}) {
  return (
    <label className="mt-6 block">
      <span className="text-sm font-semibold">Votre ville</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 block w-full rounded-xl border border-nuit/20 bg-white px-4 py-3 text-base focus:outline-2 focus:outline-vert sm:max-w-xs"
      >
        {cities.map((city) => (
          <option key={city.id} value={city.id}>
            {city.name}
          </option>
        ))}
      </select>
    </label>
  );
}
