export const PAYMENT_METHODS = ["MOBILE_MONEY", "CARD", "WHATSAPP_BUSINESS", "EXPENSEO"] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export const ORDER_STATUSES = [
  "NEW", "CONFIRMED", "PREPARING", "READY", "OUT_FOR_DELIVERY", "DELIVERED", "CANCELLED",
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export type TeamRole = "SUPER_ADMIN" | "MANAGER" | "KITCHEN" | "COURIER";

export type City = { id: string; name: string; is_default: boolean };
export type Category = { id: string; name: string };
export type Dish = {
  id: string;
  category_id: string | null;
  name: string;
  short_description: string | null;
  price_fcfa: number;
  photo_url: string | null;
  is_featured: boolean;
};
