import { test } from "node:test";
import assert from "node:assert/strict";
import { getPreorderWindow, validateDeliveryDate } from "../lib/preorder.ts";

// Pointe-Noire = UTC+1
const at = (utc: string) => new Date(`2026-12-31T${utc}Z`);

test("09h59 : d'aujourd'hui à dans 6 jours", () => {
  const { allowedDates } = getPreorderWindow(at("08:59:59"));
  assert.equal(allowedDates.length, 7);
  assert.equal(allowedDates[0], "2026-12-31");
  assert.equal(allowedDates.at(-1), "2027-01-06");
});
test("10h00 : de demain à dans 7 jours", () => {
  const { allowedDates } = getPreorderWindow(at("09:00:00"));
  assert.equal(allowedDates[0], "2027-01-01");
  assert.equal(allowedDates.at(-1), "2027-01-07");
  assert.equal(validateDeliveryDate("2026-12-31", at("09:00:00")).ok, false);
  assert.equal(validateDeliveryDate("2027-01-07", at("09:00:00")).ok, true);
});
test("plus d'une semaine, hier et format invalide refusés", () => {
  for (const d of ["2027-01-07", "2027-01-08", "2026-12-30", "demain", null]) {
    assert.equal(validateDeliveryDate(d, at("07:00:00")).ok, false);
  }
});
