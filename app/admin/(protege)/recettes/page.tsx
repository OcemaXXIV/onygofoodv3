import { RecipeContent, type RecipeData } from "@/components/admin/RecipeContent";
import { requireRecipeAccess } from "@/lib/admin/auth";
import { createAdminClient } from "@/lib/supabase/admin";

type Recipe = RecipeData & {
  id: string;
  name: string;
  code: string | null;
  food_categories: { name: string } | null;
};

export default async function RecipesPage() {
  await requireRecipeAccess();
  const { data, error } = await createAdminClient()
    .from("food_dishes")
    .select("id, name, code, allergens, food_categories(name), food_dish_ingredients(ingredient_name, quantity_text, sort_order), food_dish_steps(step_number, instruction, photo_url)")
    .order("name");
  const dishes = (data ?? []) as unknown as Recipe[];

  return (
    <>
      <h1 className="mb-4 text-2xl font-bold">Recettes</h1>
      {error && <p>Impossible de charger les recettes.</p>}
      {!error && dishes.length === 0 && <p className="rounded-2xl bg-white p-6 text-center">Aucun plat.</p>}
      <ul className="space-y-3">
        {dishes.map((dish) => (
          <li key={dish.id} className="rounded-2xl bg-white p-4 shadow-sm">
            <details>
              <summary className="cursor-pointer font-titre font-semibold">
                {dish.code && `${dish.code} · `}{dish.name} <span className="text-sm font-normal text-nuit/60">{dish.food_categories?.name}</span>
              </summary>
              <RecipeContent dish={dish} />
            </details>
          </li>
        ))}
      </ul>
    </>
  );
}
