import type { OrderStatus } from "./types";

export const STATUS_LABELS: Record<OrderStatus, string> = {
  NEW: "Nouvelle", CONFIRMED: "Confirmée", PREPARING: "En préparation", READY: "Prête",
  OUT_FOR_DELIVERY: "En livraison", DELIVERED: "Livrée", CANCELLED: "Annulée",
};

export const STATUS_COLORS: Record<OrderStatus, string> = {
  NEW: "bg-blue-100 text-blue-800",
  CONFIRMED: "bg-cyan-100 text-cyan-800",
  PREPARING: "bg-amber-100 text-amber-800",
  READY: "bg-purple-100 text-purple-800",
  OUT_FOR_DELIVERY: "bg-indigo-100 text-indigo-800",
  DELIVERED: "bg-emerald-100 text-emerald-800",
  CANCELLED: "bg-red-100 text-red-700",
};

export const isActive = (s: OrderStatus) => s !== "DELIVERED" && s !== "CANCELLED";

/** Étape suivante proposée en un clic. */
export const NEXT_STATUS: Partial<Record<OrderStatus, [OrderStatus, string]>> = {
  NEW: ["CONFIRMED", "Confirmer"],
  CONFIRMED: ["PREPARING", "Préparer"],
  PREPARING: ["READY", "Prête à livrer"],
  READY: ["OUT_FOR_DELIVERY", "Partir livrer"],
  OUT_FOR_DELIVERY: ["DELIVERED", "Livrée"],
};
