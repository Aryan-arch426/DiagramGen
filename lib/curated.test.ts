import { strict as assert } from "node:assert";
import { test } from "node:test";
import { isHeartReferenceRequest } from "./curated.ts";

test("recognizes general requests for the heart without overriding specific questions", () => {
  for (const text of ["human heart", "heart anatomy", "a labelled diagram of the human heart", "draw a detailed human heart diagram"]) assert.equal(isHeartReferenceRequest(text), true, text);
  for (const text of ["heart valve defects", "human heart blood flow arrows", "diagram of the heart and lungs", "kidney anatomy"]) assert.equal(isHeartReferenceRequest(text), false, text);
});
