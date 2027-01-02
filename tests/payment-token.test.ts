import { test } from "node:test";
import assert from "node:assert/strict";
import { readPayment, signPayment } from "../lib/payment-token.ts";

const secret = "a".repeat(40);
const order = { type: "request" as const, id: "id-1", reference: "OF-2847", amount: 4500 };

test("un message signé se relit", () => {
  assert.equal(readPayment(signPayment(order, secret, 60), "request", secret)?.amount, 4500);
});
test("refus : montant modifié, mauvais secret, mauvais type, expiré", () => {
  const token = signPayment(order, secret, 60);
  const [body, sig] = token.split(".");
  const cheap = Buffer.from(Buffer.from(body, "base64url").toString().replace("4500", "1")).toString("base64url");
  assert.equal(readPayment(`${cheap}.${sig}`, "request", secret), null);
  assert.equal(readPayment(token, "request", "b".repeat(40)), null);
  assert.equal(readPayment(token, "receipt", secret), null);
  assert.equal(readPayment(token, "request", secret, Date.now() + 61_000), null);
  assert.equal(readPayment("n'importe quoi", "request", secret), null);
});
