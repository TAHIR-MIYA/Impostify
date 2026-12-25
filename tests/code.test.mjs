import test from "node:test";
import assert from "node:assert/strict";
import { makeCode } from "../src/engine/code.ts";

test("room codes are six unambiguous characters", () => {
  for (const r of [0, 0.5, 0.999999]) assert.match(makeCode(() => r), /^[A-HJ-NP-Z2-9]{6}$/);
});
