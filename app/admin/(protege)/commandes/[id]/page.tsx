import Link from "next/link";
import { notFound } from "next/navigation";
import type { AdminOrder } from "@/components/admin/Orders";
import { OrderStatusControls } from "@/components/admin/OrderStatusControls";
import { RecipeSheet, type RecipeData } from "@/components/admin/RecipeSheet";
import { requireMember } from "@/lib/admin/auth";
import { canManage, canSeeRecipes } from "@/lib/admin/roles";
import { PAYMENT_OPTIONS } from "@/lib/feature-flags";
import { dateLongue, fcfa } from "@/lib/format";
import { orderMessage, whatsappPhone } from "@/lib/order-message";
import { isUuid } from "@/lib/order-input";
import { createAdminClient } from "@/lib/supabase/admin";

type Dish = RecipeData & { code: string | null };

const card = "rounded-2xl bg-white p-4 shadow-sm";

export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  const member = await requireMember();
  const { id } = await params;
  if (!isUuid(id)) notFound();

  // Le code secret n'est lu que pour les managers et super admins.
  const secret = canManage(member.role) ? "tracking_secret, " : "";
  const db = createAdminClient();
  const { data, error } = await db
    .from("food_orders")
    .select(`id, ${secret}order_number:reference_code, created_at, payment_status, customer_name, customer_phone, customer_email, delivery_address, delivery_date:scheduled_for_date, payment_method, status, status_times, total_fcfa, food_cities(name), food_order_items(id, dish_id, dish_name:dish_name_snapshot, quantity, unit_price_fcfa)` as string)
    .eq("id", id)
    .maybeSingle();
  if (error) return <p>Impossible de charger la commande.</p>;
  if (!data) notFound();
  const order = data as unknown as AdminOrder;

  // Les recettes ne sont pas envoyées aux livreurs.
  const recipes = canSeeRecipes(member.role);
  const dishIds = order.food_order_items.flatMap((i) => (i.dish_id ? [i.dish_id] : []));
  const found = dishIds.length
    ? await db
        .from("food_dishes")
        .select(recipes ? "id, code, allergens, food_dish_ingredients(ingredient_name, quantity_text, sort_order), food_dish_steps(step_number, instruction, photo_url)" : ("id, code" as string))
        .in("id", dishIds)
    : { data: [], error: null };
  const dishes = (found.data ?? []) as unknown as Dish[];

  const created = new Date(order.created_at).toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short", timeZone: "Africa/Brazzaville" });
  const message = encodeURIComponent(orderMessage(order));

  return (
    <>
      <Link href="/admin" className="font-semibold text-vert underline">← Toutes les commandes</Link>
      <h1 className="mt-3 text-2xl font-bold">Commande {order.order_number}</h1>
      <p className="text-sm text-nuit/60">Passée le {created}</p>

      <div className="mt-4 grid items-start gap-3 lg:grid-cols-[2fr_3fr]">
        <section className={card}>
          <p className="font-titre text-lg font-bold">Livraison {dateLongue(order.delivery_date)}</p>
          <p className="mt-2 font-semibold">{order.customer_name}</p>
          <p><a className="underline" href={`tel:${order.customer_phone}`}>{order.customer_phone}</a></p>
          <p>Lieu : {order.delivery_address ?? "non précisé"} ({order.food_cities?.name})</p>
          {order.customer_email && <p>E-mail : {order.customer_email}</p>}
          <p className="mt-2"><strong>{fcfa(order.total_fcfa)}</strong> · {PAYMENT_OPTIONS.find((p) => p.value === order.payment_method)?.label}{order.payment_status === "PAID" && " (Payé)"}</p>
          {order.status_times?.EXPENSEO_TEST && (
            <p className="mt-2 rounded-xl bg-amber-50 p-3 text-sm font-semibold text-amber-900">Expenséo (test) : opération notée chez le client. Aucun argent encaissé.</p>
          )}
          {order.tracking_secret && <p className="mt-2">Code secret du client : <strong className="font-titre text-lg tracking-widest">{order.tracking_secret}</strong></p>}
          <OrderStatusControls id={order.id} number={order.order_number} status={order.status} />
          <div className="mt-3 flex flex-wrap gap-2">
            <a className="btn" target="_blank" rel="noreferrer" href={`https://wa.me/${whatsappPhone(order.customer_phone)}?text=${message}`}>Envoyer au client par WhatsApp</a>
            {order.customer_email && <a className="btn-light self-center" href={`mailto:${order.customer_email}?subject=${encodeURIComponent(`Votre commande OnygoFood ${order.order_number}`)}&body=${message}`}>Écrire par e-mail</a>}
          </div>
        </section>

        <section>
          <h2 className="mb-2 font-titre text-lg font-bold">Plats demandés</h2>
          {recipes && <p className="mb-2 text-sm text-nuit/60">Touchez un plat pour voir sa recette.</p>}
          {found.error && <p className="mb-2 font-semibold text-red-700">Impossible de charger les recettes.</p>}
          <ul className="space-y-3">
            {order.food_order_items.map((item) => {
              const dish = dishes.find((d) => d.id === item.dish_id);
              const title = (
                <>
                  <span className="font-titre font-semibold">{item.quantity}× {dish?.code ? `[${dish.code}] ` : ""}{item.dish_name}</span>
                  <span className="ml-2 text-sm text-nuit/60">{fcfa(item.unit_price_fcfa * item.quantity)}</span>
                </>
              );
              return (
                <li key={item.id} className={card}>
                  {recipes && dish ? (
                    <details>
                      <summary className="cursor-pointer">{title}</summary>
                      <div className="mt-3"><RecipeSheet dish={dish} servings={item.quantity} /></div>
                    </details>
                  ) : (
                    <p>
                      {title}
                      {recipes && !found.error && <span className="block text-sm text-nuit/60">Recette indisponible (plat supprimé du menu).</span>}
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    </>
  );
}
