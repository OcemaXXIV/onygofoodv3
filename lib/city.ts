"use client";

import { useState, useSyncExternalStore } from "react";
import type { City } from "./types";

const KEY = "onygofood.city";
const noSubscribe = () => () => {};
const readSaved = () => {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
};

/** Ville choisie, mémorisée sur le téléphone. Pointe-Noire par défaut. */
export function useCity(cities: City[]) {
  const saved = useSyncExternalStore(noSubscribe, readSaved, () => null);
  const [chosen, setChosen] = useState<string | null>(null);
  const fallback = cities.find((c) => c.is_default) ?? cities[0];
  const cityId = chosen ?? (cities.some((c) => c.id === saved) ? saved! : (fallback?.id ?? ""));

  function selectCity(id: string) {
    setChosen(id);
    try {
      localStorage.setItem(KEY, id);
    } catch {}
  }

  return [cityId, selectCity] as const;
}
