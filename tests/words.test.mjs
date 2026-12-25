import test from "node:test";
import assert from "node:assert/strict";
import { WORDS } from "../src/data/words.ts";

test("20 categories with at least 50 words at all levels", () => {
  const groups = Object.groupBy(WORDS, w => w.categoryId);
  assert.equal(Object.keys(groups).length, 20);
  for (const [id, list] of Object.entries(groups)) {
    assert.ok(list.length >= 50, `${id}: ${list.length}`);
    assert.equal(new Set(list.map(w => w.difficulty)).size, 3, id);
  }
});
test("no repeats in a category and hints never contain the word", () => {
  assert.equal(new Set(WORDS.map(w => w.id.toLowerCase())).size, WORDS.length);
  const leaks = WORDS.filter(w => new RegExp(`\\b${w.word}\\b`, "i").test(w.hint)).map(w => w.id);
  assert.deepEqual(leaks, []);
});
