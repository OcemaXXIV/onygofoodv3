import { PAYMENT_OPTIONS } from "./feature-flags";
import { dateLongue, fcfa } from "./format";
import type { LastOrder } from "./last-order";

/** Lien wa.me pré-rempli vers le numéro WhatsApp Business (null s'il n'est pas configuré). */
export function whatsappLink(order: LastOrder) {
  const phone = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "").replace(/\D/g, "");
  if (!phone) return null;
  const payment = PAYMENT_OPTIONS.find((o) => o.value === order.payment)?.label ?? order.payment;
  const message = [
    "Bonjour OnygoFood, voici ma commande.",
    `Commande : ${order.order_number}`,
    `Code secret : ${order.code}`,
    `Nom : ${order.name}`,
    `Livraison : ${dateLongue(order.delivery_date)}, ${order.address}`,
    ...order.items.map((i) => `- ${i.quantity} x ${i.name} (${fcfa(i.unit_price_fcfa * i.quantity)})`),
    `Total : ${fcfa(order.total_fcfa)}`,
    `Paiement : ${payment}`,
  ].join("\n");
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}
