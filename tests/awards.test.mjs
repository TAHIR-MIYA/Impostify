import test from "node:test";
import assert from "node:assert/strict";
import { addRound, champions, leaders } from "../src/engine/awards.ts";

test("awards and target score", () => {
  const players = [{ id: "1", name: "Ana" }, { id: "2", name: "Bo" }, { id: "3", name: "Cy" }];
  const night = addRound({}, players, ["2"], { 2: 3, 1: 2 }, true, ["1"], { 3: 2, 2: 1 });
  assert.deepEqual([leaders(night, "liar"), leaders(night, "sleuth"), leaders(night, "suspected")], [["Bo"], ["Ana"], ["Cy"]]);
  assert.deepEqual(champions(night, 3), ["Bo"]);
  assert.deepEqual(champions(night, 10), []);
  assert.deepEqual(champions(night, 0), []);
});
