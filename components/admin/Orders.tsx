"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { PAYMENT_OPTIONS } from "@/lib/feature-flags";
import { dateLongue, fcfa } from "@/lib/format";
import { isActive, STATUS_LABELS } from "@/lib/status";
import { ORDER_STATUSES, type OrderStatus, type PaymentMethod } from "@/lib/types";
import { OrderStatusControls } from "./OrderStatusControls";

export type AdminOrder = {
  id: string;
  created_at: string;
  payment_status: string | null;
  status_times?: Record<string, string> | null;
  tracking_secret?: string;
  order_number: string;
  customer_name: string;
  customer_phone: string;
  customer_email: string | null;
  delivery_address: string | null;
  delivery_date: string;
  payment_method: PaymentMethod;
  status: OrderStatus;
  total_fcfa: number;
  food_cities: { name: string } | null;
  food_order_items: { id: string; dish_id: string | null; dish_name: string; quantity: number; unit_price_fcfa: number }[];
};

// Sur téléphone, les statuts sont regroupés en quatre onglets.
const TABS = {
  NOUVELLES: { label: "Nouvelles", statuses: ["NEW"] },
  CUISINE: { label: "En préparation", statuses: ["CONFIRMED", "PREPARING"] },
  LIVRAISON: { label: "En livraison", statuses: ["READY", "OUT_FOR_DELIVERY"] },
  LIVREES: { label: "Livrées", statuses: ["DELIVERED"] },
} satisfies Record<string, { label: string; statuses: OrderStatus[] }>;
type Filter = OrderStatus | keyof typeof TABS | "TOUTES";

const matches = (filter: Filter, status: OrderStatus) =>
  filter === "TOUTES" || (filter in TABS ? (TABS[filter as keyof typeof TABS].statuses as OrderStatus[]).includes(status) : filter === status);

const normalize = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f\s]/g, "");

type Props = { orders: AdminOrder[]; codes: Record<string, string>; preorder: { today: string; sameDayOpen: boolean } };

export function Orders({ orders, codes, preorder }: Props) {
  const router = useRouter();
  const [filter, setFilter] = useState<Filter>("TOUTES");
  const [search, setSearch] = useState("");

  // Nouvelles commandes visibles sans recharger la page.
  useEffect(() => {
    const timer = setInterval(() => router.refresh(), 15_000);
    return () => clearInterval(timer);
  }, [router]);

  const q = normalize(search);
  const visible = orders
    .filter((o) => matches(filter, o.status))
    .filter((o) => !q || normalize(`${o.order_number} ${o.customer_name} ${o.customer_phone}`).includes(q))
    // Les commandes actives passent devant ; les plus récentes d'abord dans chaque groupe.
    .sort((a, b) => Number(isActive(b.status)) - Number(isActive(a.status)));

  const count = (s: OrderStatus) => orders.filter((o) => o.status === s).length;
  const pill = (value: Filter, label: string) => (
    <button key={value} type="button" aria-pressed={filter === value} onClick={() => setFilter(value)}
      className={`rounded-full px-4 py-2 text-sm font-semibold ${filter === value ? "bg-nuit text-white" : "bg-fond"}`}>
      {label}
    </button>
  );
  const todays = orders.filter((o) => o.delivery_date === preorder.today && o.status !== "CANCELLED");
  const stats = [
    [fcfa(todays.reduce((sum, o) => sum + o.total_fcfa, 0)), "CA du jour"],
    [String(todays.length), "Commandes"],
    [String(count("OUT_FOR_DELIVERY")), "En livraison"],
  ];
  const tabs: [Filter, string, number][] = [
    ["TOUTES", "Toutes", orders.length],
    ...Object.entries(TABS).map(([key, tab]): [Filter, string, number] => [key as Filter, tab.label, orders.filter((o) => matches(key as Filter, o.status)).length]),
  ];

  return (
    <>
      <section className="mb-3 rounded-2xl bg-nuit p-4 text-center text-white">
        <p className="text-sm text-vert">{preorder.sameDayOpen ? "Commandes de ce midi ouvertes" : "Commandes de ce midi closes"}</p>
        <div className="mt-2 grid grid-cols-3 divide-x divide-white/20">
          {stats.map(([value, label]) => (
            <p key={label}><strong className="block font-titre text-lg">{value}</strong><span className="text-xs text-white/70">{label}</span></p>
          ))}
        </div>
      </section>

      {/* Téléphone et tablette : onglets. Ordinateur : un bouton par statut. */}
      <div role="tablist" aria-label="Statut" className="-mx-4 flex overflow-x-auto border-b border-nuit/10 bg-white px-2 pc:hidden">
        {tabs.map(([value, label, total]) => (
          <button key={value} type="button" role="tab" aria-selected={filter === value} onClick={() => setFilter(value)}
            className={`flex flex-1 shrink-0 flex-col items-center border-b-2 px-2 py-2 text-xs font-semibold ${filter === value ? "border-nuit" : "border-transparent text-nuit/60"}`}>
            <span className={`mb-1 grid min-w-6 place-items-center rounded-full px-1 ${value === "NOUVELLES" && total ? "bg-red-100 text-red-700" : "bg-fond"}`}>{total}</span>
            <span className="whitespace-nowrap">{label}</span>
          </button>
        ))}
      </div>
      <div className="hidden flex-wrap gap-2 pc:flex">
        {pill("TOUTES", `Toutes (${orders.length})`)}
        {ORDER_STATUSES.map((s) => pill(s, `${s === "NEW" ? "Nouvelles" : STATUS_LABELS[s]} (${count(s)})`))}
      </div>
      <input className="field mt-3" type="search" placeholder="Numéro, prénom, téléphone" aria-label="Rechercher" value={search} onChange={(e) => setSearch(e.target.value)} />
      {visible.length === 0 && <p className="mt-4 rounded-2xl bg-white p-6 text-center">Aucune commande.</p>}
      <ul className="mt-4 grid items-start gap-3 lg:grid-cols-2">
        {visible.map((o) => {
          const time = new Date(o.created_at).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit", timeZone: "Africa/Brazzaville" });
          const href = `/admin/commandes/${o.id}`;
          return (
            <li key={o.id} className={`rounded-2xl border border-nuit/10 bg-white p-4 shadow-sm ${isActive(o.status) ? "" : "opacity-70"}`}>
              <Link href={href} className="block">
                <p className="font-titre font-bold underline decoration-vert decoration-2 underline-offset-4">{o.order_number} · {time} · {o.customer_name}</p>
                <ul className="mt-1 text-sm">{o.food_order_items.map((i) => <li key={i.id}>{i.quantity}× {i.dish_id && codes[i.dish_id] ? `[${codes[i.dish_id]}] ` : ""}{i.dish_name}</li>)}</ul>
                <p className="mt-1 text-sm"><strong>{fcfa(o.total_fcfa)}</strong> · {PAYMENT_OPTIONS.find((p) => p.value === o.payment_method)?.label}{o.payment_status === "PAID" && " (Payé)"}</p>
                <p className={`text-sm ${o.delivery_date === preorder.today ? "font-bold text-vert" : "text-nuit/60"}`}>
                  Livraison {o.delivery_date === preorder.today ? "aujourd'hui" : dateLongue(o.delivery_date)}
                </p>
              </Link>
              <OrderStatusControls id={o.id} number={o.order_number} status={o.status}>
                <Link href={href} className="btn-light flex-1 py-2 text-center">Voir la commande</Link>
              </OrderStatusControls>
            </li>
          );
        })}
      </ul>
    </>
  );
}
