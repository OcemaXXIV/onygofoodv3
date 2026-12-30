"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { DELIVERY_SLOT } from "@/lib/delivery";
import { dateLongue, fcfa } from "@/lib/format";
import { readLastOrder, type LastOrder } from "@/lib/last-order";
import { STATUS_LABELS } from "@/lib/status";
import { ORDER_STATUSES, type OrderStatus } from "@/lib/types";
import { OrderQr } from "./OrderQr";

const STEPS = ORDER_STATUSES.filter((s) => s !== "CANCELLED");
const ICONS: Record<OrderStatus, string> = {
  NEW: "🧾", CONFIRMED: "👍", PREPARING: "👨‍🍳", READY: "🛍️", OUT_FOR_DELIVERY: "🛵", DELIVERED: "✅", CANCELLED: "✖️",
};
const heure = (iso?: string) =>
  iso ? new Date(iso).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit", timeZone: "Africa/Brazzaville" }) : "";

type Order = {
  order_number: string;
  status: OrderStatus;
  total_fcfa: number;
  delivery_date: string;
  created_at: string;
  status_times: Partial<Record<OrderStatus, string>> | null;
  food_order_items: { dish_name: string; quantity: number }[];
};

async function fetchOrder(number: string, code: string) {
  const response = await fetch("/api/orders/track", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ number, code }),
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error);
  return result as Order;
}

type Ids = { number: string; code: string };

export function Tracking() {
  // La dernière commande de ce téléphone est suivie sans rien ressaisir.
  const raw = useSyncExternalStore(() => () => {}, readLastOrder, () => null);
  const last = raw ? (JSON.parse(raw) as LastOrder) : null;
  const [typed, setTyped] = useState<Ids | null>(null);
  const [chosen, setChosen] = useState<Ids | null>(null);
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState("");

  const number = chosen?.number ?? last?.order_number ?? "";
  const code = chosen?.code ?? last?.code ?? "";
  const form = typed ?? { number, code };

  // Actualisation automatique toutes les 10 secondes.
  useEffect(() => {
    if (!number || !code) return;
    let active = true;
    const refresh = () =>
      fetchOrder(number, code)
        .then((o) => { if (active) { setOrder(o); setError(""); } })
        .catch((e: Error) => { if (active) setError(e.message); });
    void refresh();
    const timer = setInterval(refresh, 10_000);
    return () => { active = false; clearInterval(timer); };
  }, [number, code]);

  const current = order ? STEPS.indexOf(order.status as (typeof STEPS)[number]) : -1;
  const contact = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "").replace(/\D/g, "");

  return (
    <>
      {order && (
        <section aria-live="polite">
          <div className="rounded-2xl bg-white p-5 text-center">
            <p aria-hidden className="mx-auto grid size-20 place-items-center rounded-full border-4 border-vert text-4xl">{ICONS[order.status]}</p>
            <p className="mt-3 font-titre text-xl font-bold">{STATUS_LABELS[order.status]}</p>
            <p className="text-sm text-nuit/60">{order.order_number} · {fcfa(order.total_fcfa)}</p>
            <p className="text-sm text-nuit/60">Livraison {dateLongue(order.delivery_date)}, {DELIVERY_SLOT}</p>
          </div>
          {order.status !== "CANCELLED" && order.status !== "DELIVERED" && <OrderQr number={order.order_number} code={code.toUpperCase()} />}
          {order.status !== "CANCELLED" && (
            <ol className="mt-4 rounded-2xl bg-white p-4">
              {STEPS.map((status, i) => {
                const done = i <= current;
                return (
                  <li key={status} aria-current={i === current ? "step" : undefined} className="relative flex gap-3 pb-4 last:pb-0">
                    {i < STEPS.length - 1 && <span aria-hidden className={`absolute left-[9px] top-5 h-full w-0.5 ${i < current ? "bg-vert" : "bg-nuit/10"}`} />}
                    <span aria-hidden className={`z-[1] grid size-5 shrink-0 place-items-center rounded-full text-xs text-white ${done ? "bg-vert" : "bg-nuit/15"}`}>{done ? "✓" : ""}</span>
                    <span className={done ? "font-semibold" : "text-nuit/40"}>
                      {status === "NEW" ? "Commandée" : STATUS_LABELS[status]}
                      <span className="block text-sm font-normal text-nuit/60">{done && heure(status === "NEW" ? order.created_at : order.status_times?.[status])}</span>
                    </span>
                  </li>
                );
              })}
            </ol>
          )}
          <ul className="mt-4 rounded-2xl bg-white p-4">
            {order.food_order_items.map((item) => <li key={item.dish_name}>{item.quantity} × {item.dish_name}</li>)}
          </ul>
          {contact && (
            <a className="mt-4 block rounded-2xl border border-nuit/15 bg-white py-3 text-center font-semibold" target="_blank" rel="noreferrer"
              href={`https://wa.me/${contact}?text=${encodeURIComponent(`Bonjour, j'ai une question sur ma commande ${order.order_number}.`)}`}>
              Besoin d&apos;aide ? Nous contacter
            </a>
          )}
        </section>
      )}

      {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 font-semibold text-red-700">{error}</p>}

      <form className="mt-4 rounded-2xl bg-white p-4"
        onSubmit={(e) => { e.preventDefault(); setOrder(null); setError(""); setChosen({ number: form.number.trim(), code: form.code.trim() }); }}>
        <h2 className="font-bold">Suivre une autre commande</h2>
        <label className="label">Numéro de commande
          <input className="field uppercase" required placeholder="OF-2847" value={form.number} onChange={(e) => setTyped({ ...form, number: e.target.value })} />
        </label>
        <label className="label">Code secret
          <input className="field uppercase" required value={form.code} onChange={(e) => setTyped({ ...form, code: e.target.value })} />
        </label>
        <button className="btn mt-3 w-full">Suivre ma commande</button>
      </form>
    </>
  );
}
