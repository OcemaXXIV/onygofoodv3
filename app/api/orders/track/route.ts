import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

// POST : le code secret n'apparaît pas dans les adresses ni les journaux.
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const number = String(body?.number ?? "").trim().toUpperCase().slice(0, 20);
  const code = String(body?.code ?? "").trim().toUpperCase().slice(0, 20);

  const { data, error } = await createAdminClient()
    .from("food_orders")
    .select("order_number:reference_code, status, total_fcfa, delivery_date:scheduled_for_date, created_at, status_times, food_order_items(dish_name:dish_name_snapshot, quantity)")
    .eq("reference_code", number)
    .eq("tracking_secret", code)
    .maybeSingle();

  if (error) {
    console.error("Suivi de commande :", error.message);
    return NextResponse.json({ error: "Suivi momentanément indisponible." }, { status: 500 });
  }
  if (!data) return NextResponse.json({ error: "Numéro ou code incorrect." }, { status: 404 });
  return NextResponse.json(data, { headers: { "Cache-Control": "no-store" } });
}
