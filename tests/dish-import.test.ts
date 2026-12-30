import assert from "node:assert/strict";
import { test } from "node:test";
import { IMPORT_COLUMNS, parseDishRows } from "../lib/dish-import.ts";

const header = IMPORT_COLUMNS.map((c) => c.title);
const context = { categories: [{ id: "c1", name: "Plats" }], existing: [{ name: "Saka saka", code: "PL-09" }] };

test("une ligne valide est lue avec sa recette", () => {
  const r = parseDishRows(
    [header, ["pl-01", "Poulet", "plats", "4 500", "", "", "", "", "", "oui", "Poulet : 250 g ; Sel", "Mariner | Griller"]],
    context,
  );
  assert.deepEqual(r.errors, []);
  assert.equal(r.dishes[0].dish.code, "PL-01");
  assert.equal(r.dishes[0].dish.price_fcfa, 4500);
  assert.equal(r.dishes[0].dish.category_id, "c1");
  assert.equal(r.dishes[0].dish.is_featured, true);
  assert.deepEqual(r.dishes[0].ingredients.map((i) => i.quantity_text), ["250 g", null]);
  assert.equal(r.dishes[0].steps.length, 2);
});

test("les erreurs sont signalées et les plats existants ignorés", () => {
  const r = parseDishRows([header, ["", "Saka saka", "", 3000], ["", "X", "Inconnue", "abc"]], context);
  assert.deepEqual(r.skipped, ["Saka saka"]);
  assert.match(r.errors[0], /Ligne 3 : prix invalide, catégorie/);
});
