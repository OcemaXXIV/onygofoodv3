import { notFound } from "next/navigation";
import { DishEditor } from "@/components/admin/DishEditor";
import { requireManager } from "@/lib/admin/auth";
import type { DishForm } from "@/lib/admin/dish-input";
import { isUuid } from "@/lib/order-input";
import { createAdminClient } from "@/lib/supabase/admin";

const EMPTY: DishForm = {
  name: "", code: "", category_id: "", price_fcfa: "", short_description: "", long_description: "", allergens: "",
  extra_info: "", sides_included: "", prep_time_minutes: "", extras: [], photo_url: null, is_available: true, is_featured: false, ingredients: [], steps: [],
};

export default async function DishPage({ params }: { params: Promise<{ id: string }> }) {
  await requireManager();
  const { id } = await params;
  const isNew = id === "nouveau";
  if (!isNew && !isUuid(id)) notFound();

  const supabase = createAdminClient();
  const { data: categories } = await supabase.from("food_categories").select("id, name").order("sort_order");

  let initial = EMPTY;
  if (!isNew) {
    const { data } = await supabase
      .from("food_dishes")
      .select("*, food_dish_ingredients(name:ingredient_name, quantity:quantity_text, sort_order), food_dish_steps(step_number, instruction, photo_url), food_dish_extras(id, name, price_fcfa, sort_order)")
      .eq("id", id)
      .maybeSingle();
    if (!data) notFound();
    initial = {
      name: data.name,
      code: data.code ?? "",
      category_id: data.category_id ?? "",
      price_fcfa: String(data.price_fcfa),
      short_description: data.short_description ?? "",
      long_description: data.detailed_description ?? "",
      allergens: data.allergens ?? "",
      extra_info: data.extra_info ?? "",
      sides_included: data.sides_included ?? "",
      prep_time_minutes: data.prep_time_minutes?.toString() ?? "",
      extras: [...(data.food_dish_extras ?? [])]
        .sort((a, b) => a.sort_order - b.sort_order)
        .map((e: { id: string; name: string; price_fcfa: number }) => ({ id: e.id, name: e.name, price: String(e.price_fcfa) })),
      photo_url: data.photo_url,
      is_available: data.is_available,
      is_featured: data.is_featured,
      ingredients: [...(data.food_dish_ingredients ?? [])].sort((a, b) => a.sort_order - b.sort_order).map((i: { name: string; quantity: string | null }) => ({ name: i.name, quantity: i.quantity ?? "" })),
      steps: [...(data.food_dish_steps ?? [])]
        .sort((a, b) => a.step_number - b.step_number)
        .map((s: { instruction: string | null; photo_url: string | null }) => ({ instruction: s.instruction ?? "", photo_url: s.photo_url })),
    };
  }

  return (
    <>
      <h1 className="mb-4 text-2xl font-bold">{isNew ? "Nouveau plat" : "Modifier le plat"}</h1>
      <DishEditor id={isNew ? null : id} initial={initial} categories={categories ?? []} />
    </>
  );
}
