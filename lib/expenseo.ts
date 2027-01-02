import "server-only";
import { signPayment } from "./payment-token";

/** Configuration Expenséo, ou null si la liaison n'est pas réglée dans Vercel. */
export function expenseoConfig() {
  const url = process.env.NEXT_PUBLIC_EXPENSEO_URL?.replace(/\/+$/, "");
  const secret = process.env.EXPENSEO_SHARED_SECRET ?? "";
  return url && secret.length >= 32 ? { url, secret } : null;
}

export function expenseoPaymentUrl(order: { id: string; reference: string; amount: number }) {
  const config = expenseoConfig();
  if (!config) return null;
  const token = signPayment({ type: "request", ...order }, config.secret, 7 * 24 * 3600);
  return `${config.url}/payer?demande=${token}`;
}
