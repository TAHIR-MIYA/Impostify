import test from "node:test";
import assert from "node:assert/strict";
import { tally, allCaught, isCorrectGuess, roundPoints } from "../src/engine/match.ts";

test("clear vote, tie and partial tie", () => {
  assert.deepEqual(tally({ a: "b", b: "c", c: "b" }, 1).out, ["b"]);
  assert.deepEqual(tally({ a: "b", b: "a" }, 1).tied.sort(), ["a", "b"]);
  const t = tally({ a: "x", b: "x", c: "y", d: "z" }, 2);
  assert.deepEqual([t.out, t.tied.sort(), t.left], [["x"], ["y", "z"], 1]);
  assert.throws(() => tally({ a: "a" }, 1));
});
test("all imposters must be caught", () => {
  assert.ok(!allCaught(["a", "b"], ["a"]));
  assert.ok(allCaught(["a", "b"], ["b", "a"]));
});
test("final guess", () => {
  assert.ok(isCorrectGuess(" death note ", "Death Note"));
  assert.ok(!isCorrectGuess("Bleach", "Death Note"));
});
test("scoring", () => {
  assert.deepEqual(roundPoints(["a", "b", "i"], ["i"], ["a"], "survived"), { a: 2, b: 0, i: 3 });
  assert.equal(roundPoints(["a", "i"], ["i"], [], "guessed").i, 3);
  assert.equal(roundPoints(["a", "i"], ["i"], ["a"], "normal").i, 0);
});
