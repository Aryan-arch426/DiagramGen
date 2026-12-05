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
  return <div><button className={style} disabled={working} onClick={async () => { setWorking(true); setError(""); try { await signIn("google", { callbackUrl: "/" }); } catch { setError("Sign-in could not be started. Please try again."); setWorking(false); } }}>Continue with Google</button>{error && <p role="alert" className="mt-3 text-sm text-redline">{error}</p>}</div>;
}

export default function Account({ configured, page = false }: { configured: boolean; page?: boolean }) {
  if (!configured) return page ? <p className="text-sm text-pencil">Sign-in is not available yet. You can still use DiagramGen as a guest.</p> : <a href="/login" className={style}>Sign in</a>;
  return <SessionProvider><AccountControls page={page} /></SessionProvider>;
}
