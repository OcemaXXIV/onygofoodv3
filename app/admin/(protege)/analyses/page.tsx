import Link from "next/link";
import { DeleteData } from "@/components/admin/DeleteData";
import { requireMember } from "@/lib/admin/auth";
import { canManage } from "@/lib/admin/roles";
import { summarize, type SaleOrder } from "@/lib/analytics";
import { fcfa } from "@/lib/format";
import { getPreorderWindow } from "@/lib/preorder";
import { createAdminClient } from "@/lib/supabase/admin";

const PERIODS = [["1", "Aujourd'hui"], ["7", "7 jours"], ["30", "30 jours"]] as const;
const addDays = (date: string, days: number) => new Date(Date.parse(`${date}T00:00:00Z`) + days * 86_400_000).toISOString().slice(0, 10);

async function loadOrders(from: string, to: string) {
  const db = createAdminClient();
  const rows: SaleOrder[] = [];
  for (let start = 0; ; start += 1000) {
    const { data, error } = await db
      .from("food_orders")
      .select("created_at, scheduled_for_date, status, total_fcfa, food_order_items(dish_id, dish_name_snapshot, quantity, unit_price_fcfa)")
      .gte("scheduled_for_date", from)
      .lte("scheduled_for_date", to)
      .order("created_at")
      .range(start, start + 999);
    if (error) {
      console.error("Analyses :", error.message);
      return null;
    }
    rows.push(...(data as unknown as SaleOrder[]));
    if (data.length < 1000) return rows;
  }
}

export default async function StatsPage({ searchParams }: { searchParams: Promise<{ periode?: string }> }) {
  const member = await requireMember();
  const { periode } = await searchParams;
  const days = periode === "7" || periode === "30" ? Number(periode) : 1;
  const { today } = getPreorderWindow();
  const from = addDays(today, 1 - days);

  const db = createAdminClient();
  const [orders, before, active, unavailable] = await Promise.all([
    loadOrders(from, today),
    loadOrders(addDays(from, -days), addDays(from, -1)),
    db.from("food_orders").select("id", { count: "exact", head: true }).not("status", "in", "(DELIVERED,CANCELLED)"),
    db.from("food_dishes").select("id", { count: "exact", head: true }).eq("is_available", false),
  ]);
  if (!orders || !before) return <p>Impossible de charger les analyses.</p>;

  const now = summarize(orders);
  const previous = summarize(before).revenue;
  const change = previous ? Math.round(((now.revenue - previous) / previous) * 100) : null;

  const kpis = [
    [fcfa(now.revenue), "Chiffre d'affaires", change === null ? "" : `${change >= 0 ? "↗ +" : "↘ "}${change} % vs période précédente`],
    [String(now.count), "Commandes validées", ""],
    [fcfa(now.average), "Panier moyen", ""],
    [String(active.count ?? 0), "Commandes en cours", `${unavailable.count ?? 0} plat(s) épuisé(s)`],
  ];

  // Courbe : de la première à la dernière heure avec des commandes (au moins 6h-12h).
  const used = now.hours.flatMap((n, h) => (n ? [h] : []));
  const first = Math.min(6, ...used);
  const last = Math.max(12, ...used);
  const series = now.hours.slice(first, last + 1);
  const max = Math.max(1, ...series);
  const points = series.map((n, i) => `${(i / (series.length - 1)) * 300},${90 - (n / max) * 80}`).join(" ");

  return (
    <>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-bold">Analyses &amp; CA</h1>
        <nav aria-label="Période" className="flex gap-1">
          {PERIODS.map(([value, label]) => (
            <Link key={value} href={`/admin/analyses?periode=${value}`} aria-current={String(days) === value ? "page" : undefined}
              className={`rounded-full px-3 py-1 text-sm font-semibold ${String(days) === value ? "bg-nuit text-white" : "bg-white"}`}>{label}</Link>
          ))}
        </nav>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {kpis.map(([value, label, note]) => (
          <div key={label} className="rounded-2xl border border-nuit/10 bg-white p-4 shadow-sm">
            <p className="font-titre text-xl font-bold">{value}</p>
            <p className="text-sm text-nuit/60">{label}</p>
            {note && <p className="text-xs font-semibold text-vert">{note}</p>}
          </div>
        ))}
      </div>

      <section className="mt-3 rounded-2xl bg-white p-4 shadow-sm">
        <h2 className="font-bold">Commandes par heure de commande</h2>
        <svg viewBox="-4 0 308 96" className="mt-2 w-full" role="img" aria-label={`Maximum ${max} commande(s) sur une heure`}>
          <polygon points={`0,90 ${points} 300,90`} className="fill-vert/15" />
          <polyline points={points} fill="none" className="stroke-vert" strokeWidth="2" strokeLinejoin="round" />
        </svg>
        <p className="flex justify-between text-xs text-nuit/60"><span>{first}h</span><span>pic : {max === 1 && !used.length ? 0 : max}</span><span>{last}h</span></p>
      </section>

      <section className="mt-3 rounded-2xl bg-white p-4 shadow-sm">
        <h2 className="font-bold">Top plats vendus</h2>
        {!now.top.length && <p className="text-nuit/60">Aucune vente sur la période.</p>}
        <ol className="divide-y divide-nuit/10">
          {now.top.map((dish, i) => (
            <li key={dish.name} className="flex justify-between gap-3 py-2">
              <span><strong>{i + 1}. {dish.name}</strong><span className="block text-sm text-nuit/60">{dish.quantity} portion(s)</span></span>
              <strong className="whitespace-nowrap">{fcfa(dish.amount)}</strong>
            </li>
          ))}
        </ol>
      </section>

      {canManage(member.role) && (
        <form action="/api/admin/export" method="get" className="mt-3 rounded-2xl bg-white p-4 shadow-sm">
          <input type="hidden" name="from" value={from} />
          <input type="hidden" name="to" value={today} />
          <div className="flex flex-wrap gap-3">
            <button className="btn" name="type" value="commandes">⤓ Exporter les commandes (CSV)</button>
            <button className="btn-light" name="type" value="plats">Exporter les plats vendus</button>
          </div>
          <p className="mt-2 text-sm text-nuit/60">Période affichée ci-dessus, par date de livraison.</p>
        </form>
      )}
      {member.role === "SUPER_ADMIN" && <DeleteData />}
    </>
  );
}
