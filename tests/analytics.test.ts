import assert from "node:assert/strict";
import { test } from "node:test";
import { summarize } from "../lib/analytics.ts";

const order = (status: string, total: number) => ({
  created_at: "2026-12-27T08:30:00Z", scheduled_for_date: "2026-12-27", status, total_fcfa: total,
  food_order_items: [{ dish_id: "d", dish_name_snapshot: "Poulet (+ Piment)", quantity: 2, unit_price_fcfa: total / 2 }],
});

test("les commandes annulées ne comptent pas", () => {
  const s = summarize([order("NEW", 4000), order("DELIVERED", 6000), order("CANCELLED", 9000)]);
  assert.equal(s.revenue, 10000);
  assert.equal(s.average, 5000);
  assert.equal(s.hours[9], 2);
  assert.deepEqual(s.top, [{ name: "Poulet", quantity: 4, amount: 10000 }]);
});
