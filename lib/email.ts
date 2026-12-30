import "server-only";
import { orderMessage, type OrderSummary } from "./order-message";

/**
 * E-mail de confirmation via Resend. Ne fait rien tant que RESEND_API_KEY et EMAIL_FROM ne sont pas définies.
 * Le message ne reprend aucun texte libre saisi par le client, pour éviter qu'il serve à envoyer du spam.
 */
export async function sendOrderEmail(to: string, order: OrderSummary) {
  const key = process.env.RESEND_API_KEY?.trim();
  const from = process.env.EMAIL_FROM?.trim();
  if (!key || !from) return;
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to, subject: `Votre commande OnygoFood ${order.order_number}`, text: orderMessage(order) }),
    });
    if (!response.ok) console.error("E-mail de commande :", response.status, await response.text());
  } catch (error) {
    console.error("E-mail de commande :", error);
  }
}
