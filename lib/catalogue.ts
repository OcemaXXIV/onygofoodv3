import "server-only";
import { loadCities } from "./cities";
import { createAdminClient } from "./supabase/admin";
import { isSupabaseConfigured } from "./supabase/server";
import type { Category, City, Dish } from "./types";

export async function loadCatalogue() {
  const empty = { cities: [] as City[], categories: [] as Category[], dishes: [] as Dish[] };
  if (!isSupabaseConfigured()) return { ...empty, error: "Supabase n'est pas encore configuré." };

  // Lecture côté serveur : seules des colonnes publiques sont demandées.
  const supabase = createAdminClient();
  const [cities, categories, dishes] = await Promise.all([
    loadCities(),
    supabase.from("food_categories").select("id, name").eq("is_visible", true).order("sort_order"),
    supabase
      .from("food_dishes")
      .select("id, category_id, name, short_description, price_fcfa, photo_url, is_featured")
      .eq("is_available", true)
      .order("is_featured", { ascending: false })
      .order("name"),
  ]);

  const failure = categories.error ?? dishes.error;
  if (failure) {
    console.error("Chargement du catalogue :", failure.message);
    return { ...empty, error: "Le menu est momentanément indisponible. Réessayez dans un instant." };
  }

  return {
    cities,
    categories: (categories.data ?? []) as Category[],
    // Les plats d'une catégorie masquée ne sont pas affichés.
    dishes: ((dishes.data ?? []) as Dish[]).filter(
      (d) => !d.category_id || (categories.data ?? []).some((c) => c.id === d.category_id),
    ),
    error: null,
  };
}
