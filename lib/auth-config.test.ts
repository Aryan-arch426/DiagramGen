import { strict as assert } from "node:assert";
import { test } from "node:test";
import { isAuthConfigured, isEmailConfigured, isGoogleConfigured } from "./auth-config.ts";
const base = { AUTH_SECRET:"x".repeat(32), AUTH_URL:"http://localhost:3191" };
test("enables each provider only with its own valid configuration", () => {
  assert.equal(isAuthConfigured({}), false);
  assert.equal(isGoogleConfigured({ ...base, AUTH_GOOGLE_ID:"id", AUTH_GOOGLE_SECRET:"secret" }), true);
  assert.equal(isGoogleConfigured({ ...base, AUTH_GOOGLE_ID:" ", AUTH_GOOGLE_SECRET:"secret" }), false);
  assert.equal(isEmailConfigured({ ...base, SUPABASE_URL:"https://example.supabase.co", SUPABASE_ANON_KEY:"public-key" }), true);
  assert.equal(isEmailConfigured({ ...base, SUPABASE_URL:"http://example.com", SUPABASE_ANON_KEY:"public-key" }), false);
  assert.equal(isEmailConfigured({ ...base, SUPABASE_URL:"https://example.supabase.co" }), false);
  assert.equal(isAuthConfigured({ ...base, SUPABASE_URL:"https://example.supabase.co", SUPABASE_ANON_KEY:"public-key" }), true);
  assert.equal(isAuthConfigured({ ...base, AUTH_SECRET:"short", AUTH_GOOGLE_ID:"id", AUTH_GOOGLE_SECRET:"secret" }), false);
});
