import { test } from "node:test";
import assert from "node:assert/strict";
import { ringPath } from "./science-geometry.ts";

test("isolated layers retain an inner boundary", () => {
  const path = ringPath(10, 20, 9, 8, 6, 5);
  assert.match(path, /M 1 20 a 9 8/);
  assert.match(path, /M 4 20 a 6 5/);
  assert.equal((path.match(/ Z/g) ?? []).length, 2);
});
