import { RecipeBook, type Recipe } from "@/components/admin/RecipeBook";
import { requireRecipeAccess } from "@/lib/admin/auth";
import { canManage } from "@/lib/admin/roles";
import { createAdminClient } from "@/lib/supabase/admin";

export default async function RecipesPage({ searchParams }: { searchParams: Promise<{ plat?: string }> }) {
  const member = await requireRecipeAccess();
  const { plat } = await searchParams;
  const { data, error } = await createAdminClient()
    .from("food_dishes")
    .select("*, food_categories(name), food_dish_ingredients(ingredient_name, quantity_text, sort_order), food_dish_steps(step_number, instruction, photo_url)")
    .order("name");
  const dishes = (data ?? []) as unknown as Recipe[];

  return (
    <>
      <h1 className="mb-4 text-2xl font-bold print:hidden">Recettes</h1>
      {error && <p>Impossible de charger les recettes.</p>}
      {!error && dishes.length === 0 && <p className="rounded-2xl bg-white p-6 text-center">Aucun plat.</p>}
      {dishes.length > 0 && <RecipeBook dishes={dishes} initialId={plat} canEdit={canManage(member.role)} />}
    </>
  );
}
