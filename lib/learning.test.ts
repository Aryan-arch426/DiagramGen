import { test } from "node:test";
import assert from "node:assert/strict";
import { validateLearningDiagram } from "./learning.ts";

const good = () => ({ title: "Circuit", explanation: "A simple circuit.", parts: [{ id: "battery", name: "Battery", explanation: "Supplies voltage.", shapes: [{ type: "rect", x: 10, y: 20, width: 40, height: 60, color: "#abcdef" }] }], relationships: [] });

test("accepts a bounded diagram and its selectable shapes", () => { assert.equal(validateLearningDiagram(good()).parts[0].id, "battery"); });
test("rejects unmapped, duplicate or unsafe parts", () => {
  const duplicate = good(); duplicate.parts.push(duplicate.parts[0]); assert.throws(() => validateLearningDiagram(duplicate));
  const unsafe = good(); unsafe.parts[0].shapes[0].color = 'url(https://example.com)'; assert.throws(() => validateLearningDiagram(unsafe));
  const clipped = good(); clipped.parts[0].shapes[0].x = 799; assert.throws(() => validateLearningDiagram(clipped));
  const missing = { ...good(), relationships: [{ from: "battery", to: "unknown", description: "connects" }] }; assert.throws(() => validateLearningDiagram(missing));
});
