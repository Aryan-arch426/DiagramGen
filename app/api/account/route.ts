import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { isEmailConfigured } from "@/lib/auth-config";
import { isAllowedOrigin, readLimitedJson } from "@/lib/request-security";

// Supplemental, per-instance throttling; configure shared limits at deployment.
const hits = new Map<string, number[]>();
export async function POST(request: Request) {
  if (!isAllowedOrigin(request.headers, request.url)) return NextResponse.json({ error: "Request not allowed." }, { status: 403 });
  if (!request.headers.get("content-type")?.startsWith("application/json")) return NextResponse.json({ error: "Send JSON." }, { status: 415 });
  if (!isEmailConfigured(process.env)) return NextResponse.json({ error: "Email accounts are not configured." }, { status: 503 });
  const key = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const now = Date.now(), recent = (hits.get(key) || []).filter((time) => now - time < 600_000);
  if (recent.length >= 5) return NextResponse.json({ error: "Too many attempts. Please try again later." }, { status: 429 });
  recent.push(now); hits.set(key, recent); if (hits.size > 5000) hits.delete(hits.keys().next().value!);
  let body: Record<string, unknown>;
  try { const value = await readLimitedJson(request, 4096); if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error(); body = value as Record<string, unknown>; } catch (error) { return NextResponse.json({ error: "Invalid request." }, { status: error instanceof RangeError ? 413 : 400 }); }
  const email = typeof body.email === "string" ? body.email.trim() : "";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  const client = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_ANON_KEY!, { auth: { persistSession: false, autoRefreshToken: false } });
  const origin = new URL(process.env.AUTH_URL!).origin;
  if (body.action === "signup") {
    if (typeof body.password !== "string" || body.password.length < 8 || body.password.length > 256) return NextResponse.json({ error: "Use a password between 8 and 256 characters." }, { status: 400 });
    const { error } = await client.auth.signUp({ email, password: body.password, options: { emailRedirectTo: `${origin}/login?confirmed=1` } });
    if (error && error.status !== 422) return NextResponse.json({ error: "Could not create the account. Please try again later." }, { status: 502 });
    return NextResponse.json({ message: "If this email can be registered, check your inbox for a confirmation link." });
  }
  if (body.action === "reset") {
    const { error } = await client.auth.resetPasswordForEmail(email, { redirectTo: `${origin}/reset-password` });
    if (error && error.status !== 422) return NextResponse.json({ error: "Could not send the reset email. Please try again later." }, { status: 502 });
    return NextResponse.json({ message: "If an account exists, check your inbox for a reset link." });
  }
  return NextResponse.json({ error: "Invalid request." }, { status: 400 });
}
