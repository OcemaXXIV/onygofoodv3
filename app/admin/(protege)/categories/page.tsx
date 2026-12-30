import { Categories } from "@/components/admin/Categories";
import { requireManager } from "@/lib/admin/auth";
import { createAdminClient } from "@/lib/supabase/admin";

export default async function CategoriesPage() {
  await requireManager();
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("food_categories")
    .select("id, name, description, display_order:sort_order, is_visible")
    .order("sort_order");
  if (error) return <p>Impossible de charger les catégories.</p>;
  return <Categories categories={data} />;
}
