"use client";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { User } from "firebase/auth";

interface AuthCtx {
  user: User | null;
  isAdmin: boolean;
  loading: boolean;
}
const Ctx = createContext<AuthCtx>({ user: null, isAdmin: false, loading: true });

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthCtx>({ user: null, isAdmin: false, loading: true });

  useEffect(() => {
    let unsub = () => {};
    let cancelled = false;
    (async () => {
      const [{ onAuthStateChanged }, { doc, getDoc, setDoc }, { auth, db }] = await Promise.all([
        import("firebase/auth"),
        import("firebase/firestore"),
        import("@/lib/firebase"),
      ]);
      if (cancelled) return;
      unsub = onAuthStateChanged(auth(), async (user) => {
        if (!user) return setState({ user: null, isAdmin: false, loading: false });
        let isAdmin = false;
        try {
          isAdmin = (await getDoc(doc(db(), "admins", user.uid))).exists();
        } catch {
          isAdmin = false;
        }
        // Keep a lightweight customer profile for the admin "Customers" view.
        try {
          await setDoc(
            doc(db(), "users", user.uid),
            { uid: user.uid, email: user.email ?? "", displayName: user.displayName ?? "", lastLoginAt: new Date().toISOString() },
            { merge: true },
          );
        } catch {
          /* rules may not be deployed yet — non-blocking */
        }
        setState({ user, isAdmin, loading: false });
      });
    })();
    return () => {
      cancelled = true;
      unsub();
    };
  }, []);

  return <Ctx.Provider value={state}>{children}</Ctx.Provider>;
}

export const useAuth = () => useContext(Ctx);
