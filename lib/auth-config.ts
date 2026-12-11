type Env = Record<string, string | undefined>;
function baseConfigured(env: Env): boolean {
  if (!env.AUTH_SECRET || env.AUTH_SECRET.length < 32 || !env.AUTH_URL) return false;
  try { const url = new URL(env.AUTH_URL); return url.protocol === "https:" || (url.protocol === "http:" && ["localhost", "127.0.0.1"].includes(url.hostname)); } catch { return false; }
}
export function isGoogleConfigured(env: Env): boolean { return baseConfigured(env) && !!env.AUTH_GOOGLE_ID?.trim() && !!env.AUTH_GOOGLE_SECRET?.trim(); }
export function isEmailConfigured(env: Env): boolean {
  if (!baseConfigured(env) || !env.SUPABASE_URL || !env.SUPABASE_ANON_KEY?.trim()) return false;
  try { const url = new URL(env.SUPABASE_URL); return url.protocol === "https:"; } catch { return false; }
}
export function isAuthConfigured(env: Env): boolean { return isGoogleConfigured(env) || isEmailConfigured(env); }
