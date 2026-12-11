/** A random Auth.js session secret and OAuth client credentials are required. */
export function isAuthConfigured(env: Record<string, string | undefined>): boolean {
  if (!(env.AUTH_SECRET && env.AUTH_SECRET.length >= 32 && env.AUTH_GOOGLE_ID?.trim() && env.AUTH_GOOGLE_SECRET?.trim() && env.AUTH_URL)) return false;
  try { const url = new URL(env.AUTH_URL); return url.protocol === "https:" || (url.protocol === "http:" && (url.hostname === "localhost" || url.hostname === "127.0.0.1")); } catch { return false; }
}
