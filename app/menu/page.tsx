import { CartBar } from "@/components/CartBar";
import { PageHeader } from "@/components/PageHeader";
import { Catalogue } from "@/components/Catalogue";
import { loadCatalogue } from "@/lib/catalogue";
import { getPreorderWindow } from "@/lib/preorder";

// La page dépend de l'heure (règle des 10h) : pas de mise en cache.
export const dynamic = "force-dynamic";

export default async function MenuPage() {
  const { cities, categories, dishes, error } = await loadCatalogue();
  const preorder = getPreorderWindow();

  return (
    <main className="mx-auto max-w-5xl px-4 pb-28">
      <PageHeader title="Nos menus du jour" back="/" />
      <p
        role="status"
        className={`rounded-2xl border-l-4 bg-white p-4 font-semibold shadow-sm ${
          preorder.sameDayOpen ? "border-vert" : "border-amber-500"
        }`}
      >
        {preorder.message}
      </p>

      {error ? (
        <p className="mt-6 rounded-2xl bg-white p-6 text-center">{error}</p>
      ) : (
        <Catalogue cities={cities} categories={categories} dishes={dishes} />
      )}
      <CartBar />
    </main>
  );
}
