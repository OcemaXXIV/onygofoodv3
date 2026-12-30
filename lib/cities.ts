import "server-only";
import { createAdminClient } from "./supabase/admin";
import type { City } from "./types";

/** Villes actives. Pointe-Noire est proposée par défaut. */
export async function loadCities(): Promise<City[]> {
  const { data, error } = await createAdminClient()
    .from("food_cities")
    .select("id, name")
    .eq("is_active", true)
    .order("name");
  if (error) console.error("Villes :", error.message);
  return (data ?? []).map((c) => ({ ...c, is_default: c.name === "Pointe-Noire" }));
}
