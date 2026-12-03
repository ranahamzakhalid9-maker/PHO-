"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

/** Ctrl+Alt+A opens the admin dashboard. A convenience only: /admin still requires an admin sign-in. */
export function AdminShortcut() {
  const router = useRouter();
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.altKey && !e.shiftKey && !e.metaKey && (e.code === "KeyA" || e.key.toLowerCase() === "a")) {
        e.preventDefault();
        router.push("/admin");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [router]);
  return null;
}
