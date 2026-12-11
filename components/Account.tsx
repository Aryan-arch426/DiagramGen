"use client";

import { SessionProvider, signIn, signOut, useSession } from "next-auth/react";
import { useState } from "react";

const style = "rounded-lg border border-ink/30 bg-paper px-3 py-2 text-sm font-medium hover:bg-wash disabled:opacity-60";
function AccountControls({ page = false }: { page?: boolean }) {
  const { data: session, status } = useSession();
  const [working, setWorking] = useState(false);
  const [error, setError] = useState("");
  if (status === "loading") return <span className="text-sm text-pencil">Checking sign-in…</span>;
  if (session?.user) return <div className="flex flex-wrap items-center gap-2"><span className="max-w-[12rem] truncate text-sm">{session.user.name || session.user.email || "Signed in"}</span><button className={style} disabled={working} onClick={async () => { setWorking(true); try { await signOut({ callbackUrl: "/" }); } catch { setError("Sign out failed. Please try again."); setWorking(false); } }}>Sign out</button>{error && <span role="alert" className="text-sm text-redline">{error}</span>}</div>;
  if (!page) return <a href="/login" className={style}>Sign in</a>;
  return <div><button className="flex w-full items-center justify-center gap-3 rounded-xl border border-ink bg-ink px-4 py-3.5 text-sm font-bold text-vellum transition-colors hover:bg-blue disabled:opacity-60" disabled={working} onClick={async () => { setWorking(true); setError(""); try { await signIn("google", { callbackUrl: "/" }); } catch { setError("Sign-in could not be started. Please try again."); setWorking(false); } }}><svg width="19" height="19" viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285f4" d="M21.6 12.23c0-.71-.06-1.4-.18-2.05H12v3.88h5.38a4.6 4.6 0 0 1-2 3.02v2.52h3.23c1.89-1.74 2.99-4.31 2.99-7.37Z"/><path fill="#34a853" d="M12 22c2.7 0 4.97-.9 6.62-2.4l-3.23-2.52c-.9.6-2.05.95-3.39.95-2.6 0-4.8-1.76-5.58-4.12H3.08v2.6A10 10 0 0 0 12 22Z"/><path fill="#fbbc05" d="M6.42 13.91a6 6 0 0 1 0-3.82v-2.6H3.08a10 10 0 0 0 0 9.02l3.34-2.6Z"/><path fill="#ea4335" d="M12 5.97c1.47 0 2.79.51 3.83 1.51l2.86-2.86A9.6 9.6 0 0 0 12 2a10 10 0 0 0-8.92 5.49l3.34 2.6C7.2 7.73 9.4 5.97 12 5.97Z"/></svg>{working ? "Connecting…" : "Continue with Google"}</button>{error && <p role="alert" className="mt-3 text-sm text-redline">{error}</p>}</div>;
}

export default function Account({ configured, page = false }: { configured: boolean; page?: boolean }) {
  if (!configured) return page ? <p className="text-sm text-pencil">Sign-in is not available yet. You can still use DiagramGen as a guest.</p> : <a href="/login" className={style}>Sign in</a>;
  return <SessionProvider><AccountControls page={page} /></SessionProvider>;
}
