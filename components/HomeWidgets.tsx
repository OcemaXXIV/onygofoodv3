"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { useCity } from "@/lib/city";
import { DELIVERY_SLOT } from "@/lib/delivery";
import { dateLongue } from "@/lib/format";
import { readLastOrder, type LastOrder } from "@/lib/last-order";
import { isActive, STATUS_LABELS } from "@/lib/status";
import type { City, OrderStatus } from "@/lib/types";

const useLastOrder = () => {
  const raw = useSyncExternalStore(() => () => {}, readLastOrder, () => null);
  return raw ? (JSON.parse(raw) as LastOrder) : null;
};

export function HeaderCity({ cities }: { cities: City[] }) {
  const [cityId, selectCity] = useCity(cities);
  return (
    <label className="mt-1 flex items-center gap-1 text-sm text-white/70">
      <span aria-hidden>📍</span>
      <span className="sr-only">Votre ville</span>
      <select value={cityId} onChange={(e) => selectCity(e.target.value)} className="bg-transparent">
        {cities.map((c) => <option key={c.id} value={c.id} className="text-nuit">{c.name}</option>)}
      </select>
    </label>
  );
}

/** Prénom repris de la dernière commande passée sur ce téléphone. */
export function Greeting() {
  const first = useLastOrder()?.name.trim().split(" ")[0];
  return <p className="mt-5 text-white/70">Bonjour{first ? ` ${first}` : ""} 👋</p>;
}

/** Commande en cours passée depuis ce téléphone. */
export function NextDelivery({ today }: { today: string }) {
  const order = useLastOrder();
  const [status, setStatus] = useState<OrderStatus | null>(null);
  const number = order?.order_number;
  const code = order?.code;

  useEffect(() => {
    if (!number) return;
    fetch("/api/orders/track", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ number, code }) })
      .then((r) => (r.ok ? r.json() : null))
      .then((o) => setStatus(o?.status ?? null))
      .catch(() => {});
  }, [number, code]);

  if (!order || !status || !isActive(status) || order.delivery_date < today) return null;
  return (
    <Link href="/suivi" className="mt-3 block rounded-2xl bg-white p-4 shadow-sm">
      <p className="font-titre font-semibold">Prochaine livraison :</p>
      <p className="text-sm">{order.delivery_date === today ? "Aujourd'hui" : dateLongue(order.delivery_date)}, {DELIVERY_SLOT} · {order.order_number}</p>
      <span className="mt-2 inline-block rounded-full bg-vert/15 px-3 py-1 text-sm font-semibold">{STATUS_LABELS[status]}</span>
    </Link>
  );
}
