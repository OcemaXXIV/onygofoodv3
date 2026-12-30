import { Orders, type AdminOrder } from "@/components/admin/Orders";
import { requireMember } from "@/lib/admin/auth";
import { canManage } from "@/lib/admin/roles";
import { getPreorderWindow } from "@/lib/preorder";
import { createAdminClient } from "@/lib/supabase/admin";

export default async function OrdersPage() {
  const member = await requireMember();
  // Le code secret n'est envoyé au navigateur que pour les managers et super admins.
  const secret = canManage(member.role) ? "tracking_secret, " : "";
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("food_orders")
    .select(`id, ${secret}order_number:reference_code, created_at, payment_status, customer_name, customer_phone, customer_email, delivery_address, delivery_date:scheduled_for_date, payment_method, status, total_fcfa, food_cities(name), food_order_items(id, dish_id, dish_name:dish_name_snapshot, quantity, unit_price_fcfa)` as string)
    .order("created_at", { ascending: false })
    .limit(1000);
  const { data: dishes } = await supabase.from("food_dishes").select("id, code").not("code", "is", null);
  const codes = Object.fromEntries((dishes ?? []).map((d) => [d.id, d.code as string]));

  return (
    <>
      <h1 className="mb-4 text-2xl font-bold">Commandes</h1>
      {error ? <p>Impossible de charger les commandes.</p> : <Orders orders={(data ?? []) as unknown as AdminOrder[]} codes={codes} preorder={getPreorderWindow()} />}
    </>
  );
}
