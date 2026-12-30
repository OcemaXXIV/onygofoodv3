import Link from "next/link";
import { DishImport } from "@/components/admin/DishImport";
import { DishList, type DishRow } from "@/components/admin/DishList";
import { requireManager } from "@/lib/admin/auth";
import { createAdminClient } from "@/lib/supabase/admin";

export default async function DishesPage() {
  await requireManager();
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("food_dishes")
    .select("id, name, code, price_fcfa, photo_url, is_available, is_featured, food_categories(name)")
    .order("name");

  return (
    <>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Plats</h1>
        <Link href="/admin/plats/nouveau" className="btn">+ Nouveau plat</Link>
      </div>
      <DishImport />
      {error ? <p>Impossible de charger les plats.</p> : <DishList dishes={(data ?? []) as unknown as DishRow[]} />}
    </>
  );
}
