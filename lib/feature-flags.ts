import type { PaymentMethod } from "./types";

const expenseoEnabled = process.env.NEXT_PUBLIC_ENABLE_EXPENSEO === "true";

/** Moyens de paiement proposés au client. Le serveur devra refuser ceux qui sont désactivés. */
export const PAYMENT_OPTIONS: { value: PaymentMethod; label: string; enabled: boolean }[] = [
  { value: "MOBILE_MONEY", label: "Mobile Money", enabled: true },
  { value: "CARD", label: "Carte bancaire", enabled: true },
  { value: "WHATSAPP_BUSINESS", label: "WhatsApp Business", enabled: true },
  { value: "EXPENSEO", label: expenseoEnabled ? "Expenséo" : "Expenséo (bientôt disponible)", enabled: expenseoEnabled },
];
