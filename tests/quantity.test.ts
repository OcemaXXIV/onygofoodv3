import { test } from "node:test";
import assert from "node:assert/strict";
import { scaleQuantity } from "../lib/quantity.ts";

const plain = (t: string, f: number) => scaleQuantity(t, f).text.replace(/[\u00a0\u202f]/g, " ");

test("nombres, unités et pluriels", () => {
  assert.equal(plain("350 g", 2), "700 g");
  assert.equal(plain("350g", 4), "1 400g");
  assert.equal(plain("1 500 ml", 2), "3 000 ml");
  assert.equal(plain("1,5 l", 2), "3 l");
  assert.equal(plain("1/2 oignon", 4), "2 oignon");
  assert.equal(plain("1 pincée", 2), "2 pincées");
  assert.equal(plain("2 à 3 feuilles", 2), "4 à 6 feuilles");
});
test("quantité sans nombre : inchangée et signalée", () => {
  assert.deepEqual(scaleQuantity("au goût", 2), { text: "au goût", scaled: false });
  assert.deepEqual(scaleQuantity("au goût", 1), { text: "au goût", scaled: true });
});
