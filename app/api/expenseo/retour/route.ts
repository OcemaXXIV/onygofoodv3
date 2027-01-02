import { NextResponse } from "next/server";
import { expenseoConfig } from "@/lib/expenseo";
import { readPayment } from "@/lib/payment-token";
import { createAdminClient } from "@/lib/supabase/admin";

/** Retour d'Expenséo. Mode test : on note l'opération, la commande n'est PAS marquée payée. */
export async function GET(request: Request) {
  const back = (result: "ok" | "erreur") => NextResponse.redirect(new URL(`/confirmation?expenseo=${result}`, request.url));
  const config = expenseoConfig();
  const receipt = config && readPayment(new URL(request.url).searchParams.get("recu"), "receipt", config.secret);
  if (!receipt) return back("erreur");

  const db = createAdminClient();
  const order = await db.from("food_orders").select("total_fcfa, payment_method, status_times").eq("id", receipt.id).maybeSingle();
  if (!order.data || order.data.payment_method !== "EXPENSEO" || order.data.total_fcfa !== receipt.amount) return back("erreur");

  const status_times = order.data.status_times as Record<string, string> | null;
  if (!status_times?.EXPENSEO_TEST) {
    const saved = await db.from("food_orders").update({ status_times: { ...status_times, EXPENSEO_TEST: new Date().toISOString() } }).eq("id", receipt.id);
    if (saved.error) return back("erreur");
  }
  return back("ok");
}
