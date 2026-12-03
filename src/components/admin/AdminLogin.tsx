"use client";
import { useState } from "react";
import { Loader2, Lock } from "lucide-react";

export function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErr("");
    try {
      const [fa, { auth }] = await Promise.all([import("firebase/auth"), import("@/lib/firebase")]);
      await fa.setPersistence(auth(), fa.browserLocalPersistence);
      await fa.signInWithEmailAndPassword(auth(), email, password);
    } catch {
      setErr("Incorrect email or password.");
    } finally {
      setBusy(false);
    }
  };
  return (
    <form onSubmit={submit} className="mt-6 space-y-3 text-left">
      <div><label htmlFor="ad-em" className="label">Email</label><input id="ad-em" type="email" required autoComplete="email" className="field" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
      <div><label htmlFor="ad-pw" className="label">Password</label><input id="ad-pw" type="password" required autoComplete="current-password" className="field" value={password} onChange={(e) => setPassword(e.target.value)} /></div>
      {err && <p role="alert" className="rounded-xl bg-destructive/10 p-3 text-sm font-semibold text-destructive">{err}</p>}
      <button type="submit" disabled={busy} className="btn btn-primary w-full">{busy ? <Loader2 className="size-4 animate-spin" /> : <Lock className="size-4" />}Sign in to admin</button>
      <p className="text-center text-xs text-muted">You stay signed in on this device. Next time, press Ctrl+Alt+A.</p>
    </form>
  );
}
