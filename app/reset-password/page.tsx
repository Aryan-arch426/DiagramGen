import Link from "next/link";
import { isEmailConfigured } from "@/lib/auth-config";
import ResetPassword from "@/components/ResetPassword";
export const dynamic = "force-dynamic";
export default function ResetPage() {
  const configured = isEmailConfigured(process.env);
  return <main className="mx-auto flex min-h-screen max-w-lg items-center px-6"><section className="hard w-full rounded-2xl border border-ink bg-paper p-8"><Link href="/login" className="text-sm underline">← Back to sign in</Link><h1 className="mt-6 text-3xl font-bold">Choose a new password</h1>{configured ? <ResetPassword url={process.env.SUPABASE_URL!} anonKey={process.env.SUPABASE_ANON_KEY!} /> : <p className="mt-4">Password reset is not available yet.</p>}</section></main>;
}
