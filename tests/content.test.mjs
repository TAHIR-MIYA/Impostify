import test from "node:test";
import assert from "node:assert/strict";
import { checkWord, parseCsv, toCsv } from "../src/engine/content.ts";
import { applyRound } from "../src/engine/stats.ts";

test("word validation", () => {
  assert.ok(checkWord("Pizza", "Popular pizza", []));
  assert.ok(checkWord("Pizza", "Food", ["pizza"]));
  assert.equal(checkWord("Pizza", "Food", []), null);
});
test("CSV round trip keeps commas and quotes", () => {
  const rows = [{ category: "Mine", word: 'Say "hi"', hint: "a, b", difficulty: "hard" }];
  assert.deepEqual(parseCsv(toCsv(rows)), rows);
});
test("statistics", () => {
  const players = [{ id: "1", name: "Ana" }, { id: "2", name: "Bo" }];
  const s = applyRound({}, players, ["2"], { 2: 3 }, false);
  assert.deepEqual([s.bo.points, s.bo.wins, s.bo.imposterWins, s.ana.wins, s.ana.games], [3, 1, 1, 0, 1]);
});
