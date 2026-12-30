"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { addToCart, type NewItem } from "@/lib/cart";
import { fcfa } from "@/lib/format";
import { QuantityStepper } from "./QuantityStepper";

type Extra = { id: string; name: string; price_fcfa: number };

export function AddToCart({ dish, extras }: { dish: NewItem; extras: Extra[] }) {
  const [quantity, setQuantity] = useState(1);
  const [chosen, setChosen] = useState<string[]>([]);
  const router = useRouter();
  const selected = extras.filter((e) => chosen.includes(e.id));
  const price = dish.price + selected.reduce((sum, e) => sum + e.price_fcfa, 0);

  function add() {
    const name = selected.length ? `${dish.name} (+ ${selected.map((e) => e.name).join(", ")})` : dish.name;
    addToCart({ ...dish, name, price, extraIds: selected.map((e) => e.id) }, quantity);
    router.push("/menu");
  }

  return (
    <>
      {extras.length > 0 && (
        <fieldset className="mt-4 border-t border-nuit/10 pt-4">
          <legend className="float-left mb-1 w-full font-semibold">Suppléments</legend>
          {extras.map((e) => (
            <label key={e.id} className="clear-left flex min-h-11 items-center gap-3">
              <input type="checkbox" className="size-5 accent-vert" checked={chosen.includes(e.id)}
                onChange={(x) => setChosen(x.target.checked ? [...chosen, e.id] : chosen.filter((c) => c !== e.id))} />
              {e.name} (+{fcfa(e.price_fcfa)})
            </label>
          ))}
        </fieldset>
      )}
      <div className="fixed inset-x-0 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] z-10 mx-auto max-w-md border-t border-nuit/10 bg-white px-4 py-3 text-center pc:bottom-0 pc:left-56">
        <QuantityStepper value={quantity} onChange={setQuantity} />
        <button type="button" onClick={add} className="mt-2 w-full rounded-2xl bg-vert py-3 font-titre font-semibold text-white">
          Ajouter au panier · {fcfa(price * quantity)}
        </button>
      </div>
    </>
  );
}
