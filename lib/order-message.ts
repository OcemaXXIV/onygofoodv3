// Récapitulatif envoyé au client (WhatsApp ou e-mail).
import { dateLongue, fcfa } from "./format";

export type OrderSummary = {
  order_number: string;
  tracking_secret?: string;
  delivery_date: string;
  total_fcfa: number;
  items: { dish_name: string; quantity: number; unit_price_fcfa: number }[];
};

type AdminShape = Omit<OrderSummary, "items"> & { food_order_items: OrderSummary["items"] };

export function orderMessage(order: OrderSummary | AdminShape) {
  const items = "items" in order ? order.items : order.food_order_items;
  return [
    "Bonjour, voici votre commande OnygoFood.",
    `Commande : ${order.order_number}`,
    order.tracking_secret ? `Code secret de suivi : ${order.tracking_secret}` : null,
    `Livraison : ${dateLongue(order.delivery_date)}`,
    ...items.map((i) => `- ${i.quantity} x ${i.dish_name} (${fcfa(i.unit_price_fcfa * i.quantity)})`),
    `Total : ${fcfa(order.total_fcfa)}`,
    "Merci et bon appétit !",
  ]
    .filter(Boolean)
    .join("\n");
}

/** Numéro au format attendu par wa.me. Un numéro local congolais (0X XXX XX XX) reçoit l'indicatif 242. */
export function whatsappPhone(phone: string) {
  const digits = phone.replace(/\D/g, "");
  if (phone.trim().startsWith("+")) return digits;
  if (digits.startsWith("00")) return digits.slice(2);
  return digits.length === 9 && digits.startsWith("0") ? `242${digits}` : digits;
}
