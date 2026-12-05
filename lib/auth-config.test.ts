import { strict as assert } from "node:assert";
import { test } from "node:test";
import { isAuthConfigured } from "./auth-config.ts";

test("enables Google sign-in only with all credentials and a sufficiently long secret", () => {
  assert.equal(isAuthConfigured({}), false);
  assert.equal(isAuthConfigured({AUTH_SECRET:"x".repeat(32),AUTH_GOOGLE_ID:"id",AUTH_GOOGLE_SECRET:"secret",AUTH_URL:"http://example.com"}), false);
  assert.equal(isAuthConfigured({AUTH_SECRET:"short", AUTH_GOOGLE_ID:"id", AUTH_GOOGLE_SECRET:"secret", AUTH_URL:"http://localhost:3191"}), false);
  assert.equal(isAuthConfigured({AUTH_SECRET:"x".repeat(32), AUTH_GOOGLE_ID:"id", AUTH_GOOGLE_SECRET:"secret", AUTH_URL:"http://localhost:3191"}), true);
  assert.equal(isAuthConfigured({AUTH_SECRET:"x".repeat(32), AUTH_GOOGLE_ID:" ", AUTH_GOOGLE_SECRET:"secret", AUTH_URL:"http://localhost:3191"}), false);
});
