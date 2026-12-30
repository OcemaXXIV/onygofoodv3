import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AddToCart } from "@/components/AddToCart";
import { fcfa } from "@/lib/format";
import { isUuid } from "@/lib/order-input";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/server";

export default async function DishPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isUuid(id) || !isSupabaseConfigured()) notFound();

  const supabase = createAdminClient();
  const { data: dish } = await supabase
    .from("food_dishes")
    .select("id, name, short_description, long_description:detailed_description, allergens, extra_info, price_fcfa, photo_url, is_featured")
    .eq("id", id)
    .eq("is_available", true)
    .maybeSingle();
  if (!dish) notFound();

  // Lectures séparées : la fiche reste visible même si le script SQL n'a pas encore été exécuté.
  const [sides, extras] = await Promise.all([
    supabase.from("food_dishes").select("sides_included").eq("id", id).maybeSingle(),
    supabase.from("food_dish_extras").select("id, name, price_fcfa").eq("dish_id", id).order("sort_order"),
  ]);

  return (
    <main className="mx-auto max-w-md pb-40">
      <div className="relative aspect-[4/3] bg-nuit/10">
        {dish.photo_url && (
          <Image src={dish.photo_url} alt={dish.name} fill unoptimized sizes="(min-width: 448px) 448px, 100vw" className="object-cover" priority />
        )}
        <Link href="/menu" aria-label="Retour" className="absolute left-4 top-[calc(1rem+env(safe-area-inset-top))] grid size-11 place-items-center rounded-full bg-white text-xl shadow">←</Link>
      </div>
      <div className="relative -mt-6 rounded-t-3xl bg-white p-5">
        <h1 className="text-2xl font-bold">{dish.name}</h1>
        <p className="mt-1 font-titre text-2xl font-bold text-vert">{fcfa(dish.price_fcfa)}</p>
        {dish.is_featured && <span className="mt-1 inline-block rounded-full bg-amber-100 px-3 py-0.5 text-sm font-semibold text-amber-800">Le plus populaire</span>}
        <p className="mt-3 text-nuit/80">{dish.long_description || dish.short_description}</p>
        {sides.data?.sides_included && (
          <div className="mt-4 border-t border-nuit/10 pt-4">
            <h2 className="font-semibold">Accompagnement inclus</h2>
            <p>{sides.data.sides_included}</p>
          </div>
        )}
        {dish.allergens && <p className="mt-4"><strong>Allergènes :</strong> {dish.allergens}</p>}
        {dish.extra_info && <p className="mt-2"><strong>Infos :</strong> {dish.extra_info}</p>}
        <AddToCart dish={{ dishId: dish.id, name: dish.name, price: dish.price_fcfa, photo: dish.photo_url }} extras={extras.data ?? []} />
      </div>
    </main>
  );
}
