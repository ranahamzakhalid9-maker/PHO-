"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Heart, Loader2, LogOut, Package, Shield, ShoppingBag, MapPin } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { useAuth } from "@/components/providers/AuthProvider";
import { useWishlist } from "@/store/wishlist";
import { cn, rs } from "@/lib/utils";
import type { OrderDoc } from "@/lib/types";

function friendly(code: string) {
  if (code.includes("popup-closed")) return "Sign in popup was closed. Please try again.";
  if (code.includes("popup-blocked")) return "Popup was blocked by your browser. Please allow popups for this site.";
  if (code.includes("invalid-credential") || code.includes("wrong-password") || code.includes("user-not-found")) return "Incorrect email or password.";
  if (code.includes("email-already-in-use")) return "An account with this email already exists — sign in instead.";
  if (code.includes("weak-password")) return "Password should be at least 6 characters.";
  if (code.includes("invalid-email")) return "Please enter a valid email address.";
  if (code.includes("too-many-requests")) return "Too many attempts. Please wait a moment and try again.";
  if (code.includes("network")) return "Network problem — please check your connection.";
  return "Something went wrong. Please try again.";
}

function AuthForm() {
  const [mode, setMode] = useState<"signin" | "register" | "reset">("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ type: "err" | "ok"; text: string } | null>(null);

  const google = async () => {
    setBusy(true);
    setMsg(null);
    try {
      const [{ GoogleAuthProvider, signInWithPopup }, { auth }] = await Promise.all([import("firebase/auth"), import("@/lib/firebase")]);
      const p = new GoogleAuthProvider();
      p.setCustomParameters({ prompt: "select_account" });
      await signInWithPopup(auth(), p);
    } catch (e) {
      setMsg({ type: "err", text: friendly(String((e as { code?: string }).code ?? e)) });
    } finally {
      setBusy(false);
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      const fa = await import("firebase/auth");
      const { auth } = await import("@/lib/firebase");
      if (mode === "reset") {
        await fa.sendPasswordResetEmail(auth(), email);
        setMsg({ type: "ok", text: "Password reset instructions sent to your email." });
      } else if (mode === "register") {
        const cred = await fa.createUserWithEmailAndPassword(auth(), email, password);
        if (name.trim()) await fa.updateProfile(cred.user, { displayName: name.trim() });
      } else {
        await fa.signInWithEmailAndPassword(auth(), email, password);
      }
    } catch (err) {
      setMsg({ type: "err", text: friendly(String((err as { code?: string }).code ?? err)) });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto grid max-w-5xl overflow-hidden rounded-[36px] border border-forest-900/10 bg-white md:grid-cols-2">
      <div className="relative hidden bg-forest-900 p-10 text-cream-50 md:block">
        <div className="pointer-events-none absolute -bottom-20 -right-20 size-72 rounded-full bg-gold-400/20 blur-3xl" />
        <p className="eyebrow text-gold-300">Pure & 100% Organic</p>
        <h2 className="mt-4 font-display text-5xl leading-none">Pure Harvest.</h2>
        <p className="mt-5 text-sm leading-relaxed text-cream-50/75">Sign in to manage your Chakki Atta and Desi Ghee orders with doorstep delivery updates.</p>
        <ul className="mt-10 space-y-4 text-sm">
          {[["Live order tracking", Package], ["Saved delivery details", MapPin], ["Your wishlist on every visit", Heart]].map(([t, I]) => {
            const Icon = I as typeof Package;
            return <li key={t as string} className="flex items-center gap-3"><Icon className="size-4 text-gold-300" />{t as string}</li>;
          })}
        </ul>
      </div>
      <div className="p-7 md:p-10">
        <h2 className="font-display text-3xl">{mode === "register" ? "Create your account" : mode === "reset" ? "Reset password" : "Welcome back"}</h2>
        <p className="mt-2 text-sm text-muted">{mode === "reset" ? "We'll email you a reset link." : "Sign in with your Google account for instant one-click access and saved orders."}</p>
        {mode !== "reset" && (
          <>
            <button type="button" onClick={google} disabled={busy} className="mt-6 flex h-12 w-full items-center justify-center gap-3 rounded-full border border-forest-900/15 font-bold transition-colors hover:bg-cream-100">
              <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" /><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" /><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" /><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" /></svg>
              Continue with Google
            </button>
            <p className="my-6 flex items-center gap-3 text-xs text-muted"><span className="h-px flex-1 bg-forest-900/10" />or with email<span className="h-px flex-1 bg-forest-900/10" /></p>
          </>
        )}
        <form onSubmit={submit} className="space-y-4">
          {mode === "register" && <div><label htmlFor="nm" className="label">Full name</label><input id="nm" className="field" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" /></div>}
          <div><label htmlFor="em" className="label">Email address</label><input id="em" type="email" required className="field" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" /></div>
          {mode !== "reset" && <div><label htmlFor="pw" className="label">Password</label><input id="pw" type="password" required minLength={6} className="field" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete={mode === "register" ? "new-password" : "current-password"} /></div>}
          {msg && <p role={msg.type === "err" ? "alert" : "status"} className={cn("rounded-xl p-3 text-sm font-semibold", msg.type === "err" ? "bg-destructive/10 text-destructive" : "bg-sage-100 text-forest-700")}>{msg.text}</p>}
          <button type="submit" disabled={busy} className="btn btn-primary w-full">{busy && <Loader2 className="size-4 animate-spin" />}{mode === "register" ? "Create account" : mode === "reset" ? "Send reset link" : "Sign in"}</button>
        </form>
        <div className="mt-5 flex flex-wrap justify-between gap-2 text-sm">
          {mode === "signin" ? (
            <>
              <button type="button" onClick={() => setMode("register")} className="font-bold text-forest-700 hover:underline">Create an account</button>
              <button type="button" onClick={() => setMode("reset")} className="text-muted hover:underline">Forgot Password?</button>
            </>
          ) : (
            <button type="button" onClick={() => setMode("signin")} className="font-bold text-forest-700 hover:underline">← Back to sign in</button>
          )}
        </div>
      </div>
    </div>
  );
}

function Dashboard() {
  const { user, isAdmin } = useAuth();
  const wish = useWishlist((s) => s.ids.length);
  const [orders, setOrders] = useState<(OrderDoc & { _id: string })[] | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    let unsub = () => {};
    (async () => {
      const { watchUserOrders } = await import("@/lib/orders");
      unsub = watchUserOrders(user.uid, setOrders, (e) => { setErr(e.message); setOrders([]); });
    })();
    return () => unsub();
  }, [user]);

  const signOut = async () => {
    const [{ signOut: so }, { auth }] = await Promise.all([import("firebase/auth"), import("@/lib/firebase")]);
    await so(auth());
  };

  if (!user) return null;
  const spent = (orders ?? []).filter((o) => !String(o.status).includes("cancel")).reduce((a, o) => a + o.total, 0);

  return (
    <div className="grid gap-8 lg:grid-cols-[320px_1fr]">
      <aside className="space-y-4">
        <div className="card p-6 text-center">
          <span className="mx-auto grid size-20 place-items-center overflow-hidden rounded-full bg-forest-800 font-display text-3xl text-gold-300">
            {user.photoURL ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={user.photoURL} alt="" className="size-full object-cover" referrerPolicy="no-referrer" />
            ) : (user.displayName || user.email || "U")[0].toUpperCase()}
          </span>
          <p className="mt-4 font-display text-2xl">{user.displayName || "Pure Harvest customer"}</p>
          <p className="text-sm text-muted">{user.email}</p>
          <button type="button" onClick={signOut} className="btn btn-ghost mt-5 w-full py-2.5 text-forest-800"><LogOut className="size-4" />Sign out</button>
        </div>
        {isAdmin && <Link href="/admin" className="btn btn-gold w-full"><Shield className="size-4" />Open admin dashboard</Link>}
        <div className="grid grid-cols-2 gap-3">
          <Link href="/wishlist" className="card p-4 hover:shadow"><Heart className="size-5 text-forest-700" /><p className="mt-3 font-display text-3xl">{wish}</p><p className="text-xs text-muted">Wishlist</p></Link>
          <div className="card p-4"><ShoppingBag className="size-5 text-forest-700" /><p className="mt-3 font-display text-3xl">{orders?.length ?? "–"}</p><p className="text-xs text-muted">Orders</p></div>
        </div>
      </aside>
      <section aria-labelledby="oh">
        <div className="flex items-end justify-between">
          <h2 id="oh" className="font-display text-4xl">Order history</h2>
          {orders && orders.length > 0 && <p className="text-sm text-muted">Total: <b className="text-forest-800">{rs(spent)}</b></p>}
        </div>
        <div className="mt-6 space-y-3">
          {orders === null && <div className="grid h-40 place-items-center"><Loader2 className="size-6 animate-spin text-forest-700" /></div>}
          {err && <p className="rounded-xl bg-destructive/10 p-3 text-sm text-destructive">Couldn&apos;t load your orders right now.</p>}
          {orders && orders.length === 0 && !err && (
            <div className="rounded-[28px] border border-dashed border-forest-900/20 p-10 text-center">
              <p className="font-display text-2xl">No orders yet</p>
              <p className="mt-2 text-sm text-muted">Orders you place while signed in appear here with live status. Orders placed as a guest can be tracked with their order ID.</p>
              <Link href="/shop" className="btn btn-primary mt-6">Start shopping</Link>
            </div>
          )}
          <AnimatePresence>
            {orders?.map((o, i) => (
              <motion.div key={o._id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                <Link href={`/order/${o._id}`} className="group flex flex-wrap items-center gap-4 rounded-[24px] border border-forest-900/10 bg-white p-5 transition-shadow hover:shadow-lg">
                  <span className="grid size-12 place-items-center rounded-2xl bg-sage-100"><Package className="size-5 text-forest-700" /></span>
                  <span className="min-w-0 flex-1">
                    <b className="block font-mono text-sm">{o.orderId}</b>
                    <span className="text-xs text-muted">{new Date(o.createdAt).toLocaleDateString("en-PK", { dateStyle: "medium" })} · {o.items.length} item(s)</span>
                  </span>
                  <span className="rounded-full bg-cream-100 px-3 py-1 text-xs font-bold capitalize">{String(o.status)}</span>
                  <b>{rs(o.total)}</b>
                  <ArrowRight className="size-4 text-muted transition-transform group-hover:translate-x-1" />
                </Link>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </section>
    </div>
  );
}

export default function AccountPage() {
  const { user, loading } = useAuth();
  return (
    <>
      <PageHeader eyebrow="Customer Portal" title={user ? "My Account" : "Sign in"} crumbs={[{ label: "Account" }]} />
      <div className="container-x py-14">
        {loading ? <div className="grid h-64 place-items-center"><Loader2 className="size-8 animate-spin text-forest-700" /></div> : user ? <Dashboard /> : <AuthForm />}
      </div>
    </>
  );
}
