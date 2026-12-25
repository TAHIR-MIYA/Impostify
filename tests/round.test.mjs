import test from "node:test";
import assert from "node:assert/strict";
import { createRound, roleFor, validateName, maxImposters } from "../src/engine/round.ts";

const words = ["a", "b"].map(id => ({ id, word: "secret-" + id, categoryId: "c", hint: "thing" }));
const ids = n => Array.from({ length: n }, (_, i) => "p" + i);

test("assigns distinct imposters at min and max", () => {
  for (const [n, k] of [[3, 2], [15, 3]]) assert.equal(new Set(createRound(ids(n), words, ["c"], k).imposterIds).size, k);
  assert.equal(maxImposters(3), 2);
  assert.throws(() => createRound(ids(3), words, ["c"], 3));
  assert.throws(() => createRound(ids(16), words, ["c"], 1));
});
test("imposter never receives the word", () => {
  const r = createRound(ids(5), words, ["c"], 2);
  for (const id of r.imposterIds) assert.ok(!JSON.stringify(roleFor(r, id)).includes(r.word.word));
});
test("filters categories and avoids repeats", () => {
  assert.throws(() => createRound(ids(3), words, ["x"], 1));
  assert.equal(createRound(ids(3), words, ["c"], 1, ["a"]).word.id, "b");
  assert.equal(createRound(ids(3), words, ["c"], 1, ["b", "a"]).word.id, "b");
});
test("rejects duplicate and empty names", () => {
  assert.ok(validateName(" ana ", ["Ana"]));
  assert.ok(validateName("  ", []));
});
