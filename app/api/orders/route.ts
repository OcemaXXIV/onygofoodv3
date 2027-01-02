import { after, NextResponse } from "next/server";
import { sendOrderEmail } from "@/lib/email";
import { expenseoConfig, expenseoPaymentUrl } from "@/lib/expenseo";
import { PAYMENT_OPTIONS } from "@/lib/feature-flags";
import { parseOrderInput } from "@/lib/order-input";
import { validateDeliveryDate } from "@/lib/preorder";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { generateCode, generateReference } from "@/lib/tracking-code";

const fail = (error: string, status = 400) => NextResponse.json({ error }, { status });

function serverError(error: { message: string } | null) {
  console.error("Création de commande :", error?.message);
  return fail("Impossible d'enregistrer la commande. Réessayez.", 500);
}

export async function POST(request: Request) {
  const parsed = parseOrderInput(await request.json().catch(() => null));
  if ("error" in parsed) return fail(parsed.error);
  const order = parsed.data;

  // Règle des 10h / 1 semaine, avec l'heure du serveur.
  const window = validateDeliveryDate(order.deliveryDate);
  if (!window.ok) return fail(window.error, 409);

  if (!PAYMENT_OPTIONS.some((o) => o.value === order.payment && o.enabled)) {
    return fail("Ce moyen de paiement n'est pas encore disponible.");
  }

  if (order.payment === "EXPENSEO" && !expenseoConfig()) return fail("Expenséo n'est pas encore disponible.");

  const db = createAdminClient();
  const [city, dishes] = await Promise.all([
    db.from("food_cities").select("id").eq("id", order.cityId).eq("is_active", true).maybeSingle(),
    // Les prix sont relus dans la base : ceux du navigateur sont ignorés.
    db.from("food_dishes").select("id, name, price_fcfa").eq("is_available", true).in("id", order.items.map((i) => i.dishId)),
  ]);
  if (city.error || dishes.error) return serverError(city.error ?? dishes.error);
  if (!city.data) return fail("Cette ville n'est pas desservie.", 409);

  // Prix des suppléments : relus eux aussi dans la base.
  const wanted = order.items.flatMap((i) => i.extraIds);
  const extras = wanted.length
    ? await db.from("food_dish_extras").select("id, dish_id, name, price_fcfa").in("id", wanted)
    : { data: [], error: null };
  if (extras.error) return serverError(extras.error);

  const lines: { dish_id: string; dish_name_snapshot: string; unit_price_fcfa: number; quantity: number }[] = [];
  for (const item of order.items) {
    const dish = dishes.data.find((d) => d.id === item.dishId);
    if (!dish) return fail("Un plat de votre panier n'est plus disponible. Retirez-le puis réessayez.", 409);
    const chosen = item.extraIds.map((id) => extras.data.find((e) => e.id === id && e.dish_id === dish.id));
    if (chosen.some((e) => !e)) return fail("Un supplément de votre panier n'est plus proposé. Retirez le plat puis ajoutez-le à nouveau.", 409);
    lines.push({
      dish_id: dish.id,
      // Les suppléments sont écrits dans le nom : ils suivent la commande partout (cuisine, messages, export).
      dish_name_snapshot: chosen.length ? `${dish.name} (+ ${chosen.map((e) => e!.name).join(", ")})` : dish.name,
      unit_price_fcfa: dish.price_fcfa + chosen.reduce((sum, e) => sum + e!.price_fcfa, 0),
      quantity: item.quantity,
    });
  }
  const total = lines.reduce((sum, l) => sum + l.unit_price_fcfa * l.quantity, 0);
  const code = generateCode();
  // Client connecté : la commande apparaît dans « Mon compte ». La connexion reste facultative.
  let userId: string | null = (await (await createClient()).auth.getUser()).data.user?.id ?? null;

  // Nouvel essai si le numéro tiré au hasard existe déjà.
  let created: { id: string; reference_code: string } | null = null;
  for (let attempt = 0; attempt < 5 && !created; attempt++) {
    const inserted = await db
      .from("food_orders")
      .insert({
        reference_code: generateReference(),
        tracking_secret: code,
        ...(userId ? { user_id: userId } : {}),
        city_id: city.data.id,
        customer_name: order.name,
        customer_email: order.email || null,
        customer_phone: order.phone,
        delivery_address: order.address,
        scheduled_for_date: order.deliveryDate,
        payment_method: order.payment,
        payment_status: "PENDING",
        status: "NEW",
        total_fcfa: total,
      })
      .select("id, reference_code")
      .single();
    // Si la base n'accepte pas ce rattachement, la commande passe quand même, sans compte.
    if (inserted.error?.code === "23503" && userId) userId = null;
    else if (inserted.error && inserted.error.code !== "23505") return serverError(inserted.error);
    created = inserted.data;
  }
  if (!created) return serverError({ message: "numéro de commande indisponible" });

  const items = await db.from("food_order_items").insert(lines.map((l) => ({ ...l, order_id: created.id })));
  if (items.error) {
    await db.from("food_orders").delete().eq("id", created.id);
    return serverError(items.error);
  }

  // Envoyé après la réponse : une panne d'e-mail ne bloque jamais la commande.
  if (order.email) {
    after(() =>
      sendOrderEmail(order.email, {
        order_number: created.reference_code,
        tracking_secret: code,
        delivery_date: order.deliveryDate,
        total_fcfa: total,
        items: lines.map((l) => ({ dish_name: l.dish_name_snapshot, quantity: l.quantity, unit_price_fcfa: l.unit_price_fcfa })),
      }),
    );
  }

  return NextResponse.json(
    {
      order_number: created.reference_code,
      code,
      total_fcfa: total,
      ...(order.payment === "EXPENSEO" ? { expenseo_url: expenseoPaymentUrl({ id: created.id, reference: created.reference_code, amount: total }) } : {}),
      delivery_date: order.deliveryDate,
      items: lines.map((l) => ({ name: l.dish_name_snapshot, quantity: l.quantity, unit_price_fcfa: l.unit_price_fcfa })),
    },
    { status: 201 },
  );
}
