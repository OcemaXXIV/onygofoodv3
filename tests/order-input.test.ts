import { test } from "node:test";
import assert from "node:assert/strict";
import { parseOrderInput } from "../lib/order-input.ts";

const id = "11111111-1111-1111-1111-111111111111";
const valid = { cityId: id, name: "Jean Okouo", phone: "+242 06 123 45 67", email: "", address: "Centre-ville", payment: "MOBILE_MONEY", deliveryDate: "2026-12-31", items: [{ dishId: id, quantity: 2 }] };

test("commande valide, e-mail facultatif", () => assert.ok("data" in parseOrderInput(valid)));
test("téléphone, quantité et doublons refusés", () => {
  assert.ok("error" in parseOrderInput({ ...valid, phone: "abc" }));
  assert.ok("error" in parseOrderInput({ ...valid, items: [{ dishId: id, quantity: -1 }] }));
  assert.ok("error" in parseOrderInput({ ...valid, items: [valid.items[0], valid.items[0]] }));
});
