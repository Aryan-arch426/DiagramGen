import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import Credentials from "next-auth/providers/credentials";
import { createClient } from "@supabase/supabase-js";
import { isEmailConfigured, isGoogleConfigured } from "@/lib/auth-config";

const providers = [];
if (isGoogleConfigured(process.env)) providers.push(Google);
if (isEmailConfigured(process.env)) providers.push(Credentials({
  credentials: { email: {}, password: {} },
  async authorize(credentials) {
    if (typeof credentials.email !== "string" || typeof credentials.password !== "string" || credentials.email.length > 254 || credentials.password.length > 256) return null;
    const client = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_ANON_KEY!, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data, error } = await client.auth.signInWithPassword({ email: credentials.email.trim(), password: credentials.password });
    if (error || !data.user || !data.user.email_confirmed_at) return null;
    return { id: data.user.id, email: data.user.email, name: data.user.user_metadata?.name || data.user.email };
  },
}));

export const { handlers, auth } = NextAuth({ providers, session: { strategy: "jwt" }, pages: { signIn: "/login" } });
