import { strict as assert } from "node:assert";
import { test } from "node:test";
import { isAllowedOrigin, readLimitedJson } from "./request-security.ts";

test("rejects cross-site and mismatched browser origins", () => {
  assert.equal(isAllowedOrigin(new Headers({origin:"https://evil.example"}), "https://example.com/api/generate"), false);
  assert.equal(isAllowedOrigin(new Headers({"sec-fetch-site":"cross-site"}), "https://example.com/api/generate"), false);
  assert.equal(isAllowedOrigin(new Headers({origin:"https://example.com"}), "https://example.com/api/generate"), true);
  assert.equal(isAllowedOrigin(new Headers(), "https://example.com/api/generate"), true);
});
test("rejects oversized chunked bodies as well as declared lengths", async () => {
  await assert.rejects(readLimitedJson(new Request("https://example.com", {method:"POST",body:JSON.stringify({text:"x".repeat(100)})}), 20), RangeError);
  const ok = await readLimitedJson(new Request("https://example.com", {method:"POST",body:'{"ok":true}'}), 20);
  assert.deepEqual(ok, {ok:true});
});
