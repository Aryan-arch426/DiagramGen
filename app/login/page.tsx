import { isAuthConfigured } from "@/lib/auth-config";
import Link from "next/link";
import Account from "@/components/Account";

export const dynamic = "force-dynamic";
export default function LoginPage() {
  const configured = isAuthConfigured(process.env);
  return <main className="mx-auto flex min-h-screen max-w-xl items-center px-6 py-16"><section className="hard w-full rounded-2xl border border-ink bg-paper p-8"><Link href="/" className="text-sm underline">← Back to DiagramGen</Link><h1 className="mt-6 font-display text-4xl font-bold">Welcome to DiagramGen</h1><p className="mt-3 text-ink/75">Sign in with your Google account, or continue exploring as a guest.</p><div className="mt-6"><Account configured={configured} page /></div><p className="mt-5 text-sm text-pencil">Your diagrams are not saved to an account yet.</p></section></main>;
}
