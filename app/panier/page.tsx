import { Checkout } from "@/components/Checkout";
import { PageHeader } from "@/components/PageHeader";
import { loadCities } from "@/lib/cities";
import { isSupabaseConfigured } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function CartPage() {
  const cities = isSupabaseConfigured() ? await loadCities() : [];
  return (
    <main className="mx-auto max-w-md px-4 pb-10">
      <PageHeader title="Mon panier" back="/menu" />
      <Checkout cities={cities} />
    </main>
  );
}
