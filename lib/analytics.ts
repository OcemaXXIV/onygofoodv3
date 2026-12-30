// Calculs de la page Analyses.

export type SaleOrder = {
  created_at: string;
  scheduled_for_date: string;
  status: string;
  total_fcfa: number;
  food_order_items: { dish_id: string | null; dish_name_snapshot: string; quantity: number; unit_price_fcfa: number }[];
};

export function summarize(orders: SaleOrder[]) {
  const valid = orders.filter((o) => o.status !== "CANCELLED");
  const revenue = valid.reduce((sum, o) => sum + o.total_fcfa, 0);
  const hours = Array<number>(24).fill(0);
  const dishes = new Map<string, { name: string; quantity: number; amount: number }>();

  for (const order of valid) {
    // Heure de Pointe-Noire : UTC+1 toute l'année.
    hours[(new Date(order.created_at).getUTCHours() + 1) % 24]++;
    for (const item of order.food_order_items) {
      const name = item.dish_name_snapshot.split(" (+ ")[0];
      const key = item.dish_id ?? name;
      const line = dishes.get(key) ?? { name, quantity: 0, amount: 0 };
      line.quantity += item.quantity;
      line.amount += item.quantity * item.unit_price_fcfa;
      dishes.set(key, line);
    }
  }

  return {
    revenue,
    count: valid.length,
    average: valid.length ? Math.round(revenue / valid.length) : 0,
    hours,
    top: [...dishes.values()].sort((a, b) => b.quantity - a.quantity).slice(0, 5),
  };
}
