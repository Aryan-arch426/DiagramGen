import { isAuthConfigured } from "@/lib/auth-config";
import { handlers } from "@/auth";
import { NextResponse } from "next/server";

function configured() {
  return isAuthConfigured(process.env);
}

// A missing configuration must not break the guest application or leak secrets.
export const GET: typeof handlers.GET = (request) => configured()
  ? handlers.GET(request)
  : Promise.resolve(NextResponse.json({ error: "Sign-in is not configured." }, { status: 503 }));
export const POST: typeof handlers.POST = (request) => configured()
  ? handlers.POST(request)
  : Promise.resolve(NextResponse.json({ error: "Sign-in is not configured." }, { status: 503 }));
