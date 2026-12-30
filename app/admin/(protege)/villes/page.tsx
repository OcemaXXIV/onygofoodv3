import { Cities, type CityRow } from "@/components/admin/Cities";
import { requireManager } from "@/lib/admin/auth";
import { createAdminClient } from "@/lib/supabase/admin";

export default async function CitiesPage() {
  await requireManager();
  const { data, error } = await createAdminClient().from("food_cities").select("id, name, is_active").order("name");
  if (error) return <p>Impossible de charger les villes.</p>;
  return <Cities cities={data as CityRow[]} />;
}
