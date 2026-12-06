"use client";
import { createClient } from "@supabase/supabase-js";
import { useEffect, useState } from "react";

export default function ResetPassword({ url, anonKey }: { url: string; anonKey: string }) {
  const [ready, setReady] = useState(false), [password, setPassword] = useState(""), [message, setMessage] = useState("Open a valid password-reset link from your email."), [busy, setBusy] = useState(false);
  useEffect(() => {
    const client = createClient(url, anonKey, { auth: { storage: window.sessionStorage, persistSession: true, detectSessionInUrl: true } });
    const { data: { subscription } } = client.auth.onAuthStateChange((event) => { if (event === "PASSWORD_RECOVERY") { setReady(true); setMessage(""); } });
    return () => subscription.unsubscribe();
  }, [url, anonKey]);
  return <form className="mt-5 space-y-4" onSubmit={async (e) => {
    e.preventDefault(); setBusy(true);
    const client = createClient(url, anonKey, { auth: { storage: window.sessionStorage, persistSession: true, detectSessionInUrl: false } });
    const { error } = await client.auth.updateUser({ password });
    if (error) setMessage("Could not update your password. Request a new reset link and try again.");
    else { await client.auth.signOut(); setReady(false); setPassword(""); setMessage("Your password was updated. You can now sign in."); }
    setBusy(false);
  }}>
    {ready && <><label htmlFor="new-password" className="block text-sm font-semibold">New password<input id="new-password" type="password" autoComplete="new-password" className="mt-2 w-full rounded-lg border border-ink/30 bg-paper px-3 py-2" minLength={8} maxLength={256} required value={password} onChange={(e) => setPassword(e.target.value)} /></label><button disabled={busy} className="rounded-lg bg-ink px-4 py-2 font-semibold text-vellum disabled:opacity-60">{busy ? "Updating…" : "Update password"}</button></>}
    {message && <p role="status" className="text-sm text-pencil">{message}</p>}
  </form>;
}
