import test from "node:test";
import assert from "node:assert/strict";
import { createRound, roleFor } from "../src/engine/round.ts";
import { WORDS } from "../src/data/words.ts";

test("undercover imposter gets a similar word and no sign of being imposter", () => {
  for (let i = 0; i < 300; i++) {
    const r = createRound(["a", "b", "c"], WORDS, ["food"], 1, [], Math.random, true);
    const spy = roleFor(r, r.imposterIds[0]);
    const crew = roleFor(r, ["a", "b", "c"].find(id => id !== r.imposterIds[0]));
    assert.deepEqual(Object.keys(spy), Object.keys(crew));
    assert.equal(spy.imposter, false);
    assert.notEqual(spy.word, crew.word);
    assert.equal(WORDS.find(w => w.id === `food:${spy.word}`).difficulty, r.word.difficulty);
  }
});
test("undercover needs two words in a category", () => {
  const one = [{ id: "1", word: "x", categoryId: "c", hint: "h" }];
  assert.throws(() => createRound(["a", "b", "c"], one, ["c"], 1, [], Math.random, true));
});
