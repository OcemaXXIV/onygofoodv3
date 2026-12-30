import Image from "next/image";
import Link from "next/link";
import { CartBar } from "@/components/CartBar";
import { Catalogue } from "@/components/Catalogue";
import { Greeting, HeaderCity, NextDelivery } from "@/components/HomeWidgets";
import { loadCatalogue } from "@/lib/catalogue";
import { DELIVERY_SLOT } from "@/lib/delivery";
import { getPreorderWindow, SAME_DAY_CUTOFF_HOUR } from "@/lib/preorder";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { cities, categories, dishes, error } = await loadCatalogue();
  const preorder = getPreorderWindow();

  return (
    <main className="pb-28">
      <header className="rounded-b-[2rem] bg-nuit px-4 pb-16 pt-[calc(1rem+env(safe-area-inset-top))] text-white">
        <div className="mx-auto max-w-5xl">
          <div className="flex items-center justify-between">
            <div>
              <p className="flex items-center gap-1 font-titre text-2xl font-bold pc:hidden">
                <Image src="/logo-symbole.png" alt="" width={40} height={40} priority unoptimized />
                onygo<span className="-ml-1 text-vert">food</span>
              </p>
              <HeaderCity cities={cities} />
            </div>
            <Link href="/compte" aria-label="Mon compte" className="grid size-11 place-items-center rounded-full bg-white/10">
              <svg aria-hidden viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c0-4 4-6 8-6s8 2 8 6" /></svg>
            </Link>
          </div>
          <Greeting />
          <h1 className="mt-1 text-3xl font-bold leading-tight">Commandez le matin,<br />déjeunez à l&apos;heure.</h1>
        </div>
      </header>

      <div className="relative mx-auto -mt-10 max-w-5xl px-4">
        <div role="status" className="flex gap-3 rounded-2xl bg-white p-4 shadow-md">
          <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-full bg-vert/15 text-lg">🕙</span>
          <div>
            <p className="font-titre font-semibold">
              {preorder.sameDayOpen ? `Précommandes ce midi : ouvertes jusqu'à ${SAME_DAY_CUTOFF_HOUR}h00` : `Précommandes ouvertes à partir de demain midi`}
            </p>
            <p className="mt-1 inline-block rounded-full bg-fond px-3 py-0.5 text-sm">Livraison {DELIVERY_SLOT}</p>
            <p className="mt-1 text-sm text-nuit/60">Jusqu'à une semaine à l'avance.</p>
          </div>
        </div>
        <NextDelivery today={preorder.today} />
        {error ? (
          <p className="mt-6 rounded-2xl bg-white p-6 text-center">{error}</p>
        ) : (
          <Catalogue cities={cities} categories={categories} dishes={dishes} title="Les plats du jour" />
        )}
      </div>
      <CartBar />
    </main>
  );
}
