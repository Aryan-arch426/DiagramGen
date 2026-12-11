"use client";

import { SessionProvider, signIn, signOut, useSession } from "next-auth/react";
import { useState } from "react";

const small = "rounded-lg border border-ink/30 bg-paper px-3 py-2 text-sm font-medium hover:bg-wash disabled:opacity-60";
const field = "mt-1 w-full rounded-lg border border-ink/30 bg-paper px-3 py-2.5 text-sm text-ink focus:border-blue";
const primary = "flex w-full items-center justify-center gap-2 rounded-xl border border-ink bg-ink px-4 py-3 text-sm font-bold text-vellum hover:bg-blue disabled:opacity-60";

function AccountControls({ page = false, googleEnabled, emailEnabled }: { page?: boolean; googleEnabled: boolean; emailEnabled: boolean }) {
  const { data: session, status } = useSession();
  const [working, setWorking] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [mode, setMode] = useState<"login" | "signup" | "reset">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  if (status === "loading") return <span className="text-sm text-pencil">Checking sign-in…</span>;
  if (session?.user) return <div className="flex flex-wrap items-center gap-2"><span className="max-w-[12rem] truncate text-sm">{session.user.name || session.user.email || "Signed in"}</span><button className={small} disabled={working} onClick={async () => { setWorking(true); try { await signOut({ callbackUrl: "/" }); } catch { setError("Sign out failed. Please try again."); setWorking(false); } }}>Sign out</button>{error && <span role="alert" className="text-sm text-redline">{error}</span>}</div>;
  if (!page) return <a href="/login" className={small}>Sign in</a>;
  const switchMode = (next: typeof mode) => { setMode(next); setError(""); setMessage(""); setPassword(""); };
  const submit = async (event: React.FormEvent) => {
    event.preventDefault(); setWorking(true); setError(""); setMessage("");
    try {
      if (mode === "login") {
        const result = await signIn("credentials", { email, password, redirect: false });
        if (result?.error || !result?.ok) setError("Unable to sign in. Check your details and confirm your email.");
        else window.location.assign("/");
      } else {
        const response = await fetch("/api/account", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ action: mode === "signup" ? "signup" : "reset", email, ...(mode === "signup" ? { password } : {}) }) });
        const data = await response.json().catch(() => ({}));
        if (!response.ok) setError(data.error || "Something went wrong. Please try again."); else { setMessage(data.message); setPassword(""); }
      }
    } catch { setError("Unable to connect. Please try again."); } finally { setWorking(false); }
  };
  return <div className="space-y-4">
    {emailEnabled && <>
      <form onSubmit={submit} className="space-y-3">
        <label className="block text-sm font-semibold" htmlFor="account-email">Email<input id="account-email" className={field} type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required maxLength={254} /></label>
        {mode !== "reset" && <label className="block text-sm font-semibold" htmlFor="account-password">Password<input id="account-password" className={field} type="password" autoComplete={mode === "signup" ? "new-password" : "current-password"} value={password} onChange={(e) => setPassword(e.target.value)} required minLength={mode === "signup" ? 8 : undefined} maxLength={256} /></label>}
        {mode === "signup" && <p className="text-xs text-pencil">Use at least 8 characters. Confirm your email before signing in.</p>}
        <button className={primary} disabled={working} type="submit">{working ? "Please wait…" : mode === "login" ? "Sign in" : mode === "signup" ? "Create account" : "Send reset link"}</button>
      </form>
      <div className="flex flex-wrap justify-between gap-2 text-sm"><button type="button" className="text-blue underline" onClick={() => switchMode(mode === "login" ? "signup" : "login")}>{mode === "login" ? "Create an account" : "Back to sign in"}</button>{mode === "login" && <button type="button" className="text-blue underline" onClick={() => switchMode("reset")}>Forgot password?</button>}</div>
    </>}
    {message && <p role="status" className="text-sm text-pencil">{message}</p>}{error && <p role="alert" className="text-sm text-redline">{error}</p>}
    {googleEnabled && <button className={emailEnabled ? `${small} w-full` : primary} disabled={working} onClick={async () => { setWorking(true); setError(""); try { await signIn("google", { callbackUrl: "/" }); } catch { setError("Sign-in could not be started. Please try again."); setWorking(false); } }}>{working ? "Connecting…" : "Continue with Google"}</button>}
    {!emailEnabled && <p className="text-xs text-pencil">Email and password sign-in is not available yet.</p>}
  </div>;
}

export default function Account({ configured, googleEnabled = false, emailEnabled = false, page = false }: { configured: boolean; googleEnabled?: boolean; emailEnabled?: boolean; page?: boolean }) {
  if (!configured) return page ? <p className="text-sm text-pencil">Sign-in is not available yet. You can still use DiagramGen as a guest.</p> : <a href="/login" className={small}>Sign in</a>;
  return <SessionProvider><AccountControls page={page} googleEnabled={googleEnabled} emailEnabled={emailEnabled} /></SessionProvider>;
}
