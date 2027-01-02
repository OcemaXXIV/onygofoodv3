// Fichier identique dans OnygoFood et Expenséo : messages signés avec le secret partagé (côté serveur seulement).
import { createHmac, timingSafeEqual } from "node:crypto";

/** « request » : demande de paiement d'OnygoFood. « receipt » : confirmation renvoyée par Expenséo. */
export type Payment = { type: "request" | "receipt"; id: string; reference: string; amount: number; exp: number };

const signature = (body: string, secret: string) => createHmac("sha256", secret).update(body).digest("base64url");

export function signPayment(payment: Omit<Payment, "exp">, secret: string, validSeconds: number, now = Date.now()) {
  const body = Buffer.from(JSON.stringify({ ...payment, exp: Math.floor(now / 1000) + validSeconds })).toString("base64url");
  return `${body}.${signature(body, secret)}`;
}

/** Null si la signature, le type ou la date ne conviennent pas. */
export function readPayment(token: unknown, type: Payment["type"], secret: string, now = Date.now()): Payment | null {
  if (typeof token !== "string" || secret.length < 32 || token.length > 1000) return null;
  const [body, given, extra] = token.split(".");
  if (!body || !given || extra !== undefined) return null;
  const expected = Buffer.from(signature(body, secret));
  const received = Buffer.from(given);
  if (received.length !== expected.length || !timingSafeEqual(received, expected)) return null;
  const p = JSON.parse(Buffer.from(body, "base64url").toString()) as Payment;
  return p.type === type && p.exp * 1000 > now && Number.isInteger(p.amount) && p.amount > 0 ? p : null;
}
