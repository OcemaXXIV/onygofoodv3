import assert from "node:assert/strict";
import { test } from "node:test";
import { parseOnygoId } from "../lib/onygo-id.ts";

test("un Onygo ID est reconnu quelle que soit la saisie", () => {
  assert.equal(parseOnygoId(" ony 7k3p9qxm "), "ONY-7K3P9QXM");
  assert.equal(parseOnygoId("ONY-7K3P9QXM"), "ONY-7K3P9QXM");
  assert.equal(parseOnygoId("ONY-7K3P"), null);
  assert.equal(parseOnygoId("a@b.com"), null);
});
