"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { fcfa } from "@/lib/format";
import { readLastOrder, type LastOrder } from "@/lib/last-order";
import { whatsappLink } from "@/lib/whatsapp";
import { OrderQr } from "./OrderQr";

export function Confirmation() {
  const raw = useSyncExternalStore(() => () => {}, readLastOrder, () => null);
  if (!raw) return <p className="text-center"><Link href="/menu" className="underline">Voir le menu</Link></p>;

  const order = JSON.parse(raw) as LastOrder;
  const link = whatsappLink(order);

  return (
    <div className="text-center">
      <div aria-hidden className="mx-auto grid size-20 place-items-center rounded-full bg-vert text-4xl text-white">✓</div>
      <h1 className="mt-4 text-2xl font-bold">Commande enregistrée !</h1>
      <div className="mt-4 rounded-2xl bg-nuit p-5 text-white">
        <p className="text-sm">Votre numéro de commande</p>
        <p className="font-titre text-5xl font-bold tracking-wide break-words">{order.order_number}</p>
        <p className="mt-1 font-semibold">{fcfa(order.total_fcfa)}</p>
      </div>
      <div className="mt-4 rounded-2xl bg-white p-4">
        <p className="text-sm">Votre code secret de suivi</p>
        <p className="font-titre text-3xl font-bold tracking-widest">{order.code}</p>
      </div>
      <OrderQr number={order.order_number} code={order.code} />
      {link ? (
        <>
          <p className="mt-4">Envoyez le message pré-rempli pour garder votre code et confirmer avec nous.</p>
          <a href={link} target="_blank" rel="noreferrer" className="mt-3 block rounded-2xl bg-vert py-4 font-titre font-semibold text-white">Ouvrir WhatsApp</a>
        </>
      ) : (
        <p className="mt-4 font-semibold">Notez bien votre numéro et votre code.</p>
      )}
      <Link href="/suivi" className="mt-3 block rounded-2xl border-2 border-nuit py-3 font-semibold">Suivre ma commande</Link>
    </div>
  );
}
