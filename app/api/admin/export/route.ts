import { NextResponse } from "next/server";
import { getMember } from "@/lib/admin/auth";
import { canManage } from "@/lib/admin/roles";
import { toCsv } from "@/lib/csv";
import { PAYMENT_OPTIONS } from "@/lib/feature-flags";
import { getPreorderWindow } from "@/lib/preorder";
import { STATUS_LABELS } from "@/lib/status";
import { createAdminClient } from "@/lib/supabase/admin";
import type { OrderStatus } from "@/lib/types";

type Row = {
  reference_code: string;
  created_at: string;
  scheduled_for_date: string;
  status: OrderStatus;
  customer_name: string;
  customer_phone: string;
  customer_email: string | null;
  delivery_address: string | null;
  payment_method: string;
  total_fcfa: number;
  food_cities: { name: string } | null;
  food_order_items: { dish_id: string | null; dish_name_snapshot: string; quantity: number; unit_price_fcfa: number }[];
};

const isDate = (v: string | null): v is string => !!v && /^\d{4}-\d{2}-\d{2}$/.test(v);

export async function GET(request: Request) {
  const member = await getMember();
  if (!member || !canManage(member.role)) return NextResponse.json({ error: "Accès refusé." }, { status: 403 });

  const params = new URL(request.url).searchParams;
  const from = params.get("from");
  const to = params.get("to");
  const byDish = params.get("type") === "plats";
  const db = createAdminClient();

  // Supabase renvoie au plus 1000 lignes à la fois : on lit par tranches.
  const orders: Row[] = [];
  for (let start = 0; ; start += 1000) {
    let query = db
      .from("food_orders")
      .select("reference_code, created_at, scheduled_for_date, status, customer_name, customer_phone, customer_email, delivery_address, payment_method, total_fcfa, food_cities(name), food_order_items(dish_id, dish_name_snapshot, quantity, unit_price_fcfa)")
      .order("created_at")
      .range(start, start + 999);
    if (isDate(from)) query = query.gte("scheduled_for_date", from);
    if (isDate(to)) query = query.lte("scheduled_for_date", to);
    const { data, error } = await query;
    if (error) {
      console.error("Export :", error.message);
      return NextResponse.json({ error: "Export impossible." }, { status: 500 });
    }
    orders.push(...(data as unknown as Row[]));
    if (data.length < 1000) break;
  }

  const { data: dishes } = await db.from("food_dishes").select("id, code");
  const code = (id: string | null) => dishes?.find((d) => d.id === id)?.code ?? "";

  let rows: (string | number | null)[][];
  if (byDish) {
    const totals = new Map<string, [string, string, number, number]>();
    for (const order of orders.filter((o) => o.status !== "CANCELLED")) {
      for (const item of order.food_order_items) {
        const key = item.dish_id ?? item.dish_name_snapshot;
        const line = totals.get(key) ?? [code(item.dish_id), item.dish_name_snapshot.split(" (+ ")[0], 0, 0];
        line[2] += item.quantity;
        line[3] += item.quantity * item.unit_price_fcfa;
        totals.set(key, line);
      }
    }
    rows = [["Code", "Plat", "Quantité", "Montant (FCFA)"], ...[...totals.values()].sort((a, b) => b[2] - a[2])];
  } else {
    rows = [
      ["Numéro", "Commandée le", "Livraison", "Statut", "Client", "Téléphone", "E-mail", "Lieu", "Ville", "Paiement", "Articles", "Total (FCFA)"],
      ...orders.map((o) => [
        o.reference_code,
        new Date(o.created_at).toLocaleString("fr-FR", { timeZone: "Africa/Brazzaville" }),
        o.scheduled_for_date,
        STATUS_LABELS[o.status] ?? o.status,
        o.customer_name,
        o.customer_phone,
        o.customer_email,
        o.delivery_address,
        o.food_cities?.name ?? "",
        PAYMENT_OPTIONS.find((p) => p.value === o.payment_method)?.label ?? o.payment_method,
        o.food_order_items.map((i) => `${i.quantity} x ${code(i.dish_id) ? `[${code(i.dish_id)}] ` : ""}${i.dish_name_snapshot}`).join(", "),
        o.total_fcfa,
      ]),
    ];
  }

  return new NextResponse(toCsv(rows), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="onygofood-${byDish ? "plats" : "commandes"}-${getPreorderWindow().today}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
