import { PAYMENT_METHODS, type PaymentMethod } from "./types.ts";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isUuid = (v: unknown): v is string => typeof v === "string" && UUID.test(v);

export type OrderInput = {
  cityId: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  deliveryDate: string;
  payment: PaymentMethod;
  items: { dishId: string; quantity: number; extraIds: string[] }[];
};

const text = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

/** Vérifie les données reçues du navigateur (ne jamais leur faire confiance). */
export function parseOrderInput(body: unknown): { data: OrderInput } | { error: string } {
  const b = (body ?? {}) as Record<string, unknown>;
  const name = text(b.name, 80);
  const email = text(b.email, 120);
  const phone = text(b.phone, 30).replace(/[\s.()-]/g, "");
  const address = text(b.address, 160);
  const rawItems = Array.isArray(b.items) ? (b.items as Record<string, unknown>[]) : [];

  if (!isUuid(b.cityId)) return { error: "Choisissez votre ville." };
  if (name.length < 2) return { error: "Indiquez votre nom complet." };
  if (!/^\+?\d{8,15}$/.test(phone)) return { error: "Numéro de téléphone invalide." };
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "Adresse e-mail invalide." };
  if (address.length < 3) return { error: "Indiquez votre lieu de livraison." };
  if (!PAYMENT_METHODS.includes(b.payment as PaymentMethod)) return { error: "Choisissez un moyen de paiement." };
  if (rawItems.length === 0 || rawItems.length > 30) return { error: "Votre panier est vide ou trop grand." };

  const seen = new Set<string>();
  const items: OrderInput["items"] = [];
  for (const item of rawItems) {
    const dishId = item?.dishId;
    const quantity = item?.quantity;
    const rawExtras = item?.extraIds ?? [];
    if (!Array.isArray(rawExtras) || rawExtras.length > 10 || !rawExtras.every(isUuid)) return { error: "Un supplément est invalide." };
    const extraIds = [...new Set(rawExtras as string[])].sort();
    const key = [dishId, ...extraIds].join("+");
    if (!isUuid(dishId) || seen.has(key) || !Number.isInteger(quantity) || (quantity as number) < 1 || (quantity as number) > 20) {
      return { error: "Un article du panier est invalide." };
    }
    seen.add(key);
    items.push({ dishId, quantity: quantity as number, extraIds });
  }

  return {
    data: {
      cityId: b.cityId, name, email, phone, address,
      deliveryDate: text(b.deliveryDate, 10),
      payment: b.payment as PaymentMethod,
      items,
    },
  };
}
