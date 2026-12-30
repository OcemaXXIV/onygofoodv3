import assert from "node:assert/strict";
import { test } from "node:test";
import { toCsv } from "../lib/csv.ts";

test("le CSV neutralise les formules et garde les téléphones en texte", () => {
  const csv = toCsv([["=1+1", "+242061234567", 'a"b', 500]]);
  assert.equal(csv, '\uFEFF"\'=1+1";"\t+242061234567";"a""b";500');
});
