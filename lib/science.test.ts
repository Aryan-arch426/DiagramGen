import { test } from "node:test";
import assert from "node:assert/strict";
import { SCIENCE_TOPICS } from "./science.ts";

test("science topics cover the four subjects with unique selectable parts and sources", () => {
  assert.deepEqual(new Set(SCIENCE_TOPICS.map((topic) => topic.subject)), new Set(["Biology", "Physics", "Chemistry", "Earth and space science"]));
  assert.equal(new Set(SCIENCE_TOPICS.map((topic) => topic.id)).size, SCIENCE_TOPICS.length);
  for (const topic of SCIENCE_TOPICS) {
    assert.ok(topic.source.startsWith("https://"));
    assert.ok(topic.parts.length > 0);
    assert.equal(new Set(topic.parts.map((part) => part.id)).size, topic.parts.length);
    for (const part of topic.parts) assert.ok(part.name && part.description);
  }
});
