"use client";
import { useEffect, useState, useSyncExternalStore } from "react";

const noop = () => () => {};
/** true only after hydration — prevents persisted-store mismatches. */
export function useHydrated() {
  return useSyncExternalStore(noop, () => true, () => false);
}

export function useReducedMotionPref() {
  const [r, setR] = useState(false);
  useEffect(() => {
    const m = window.matchMedia("(prefers-reduced-motion: reduce)");
    const u = () => setR(m.matches);
    u();
    m.addEventListener("change", u);
    return () => m.removeEventListener("change", u);
  }, []);
  return r;
}

export function useMediaQuery(q: string) {
  const [v, setV] = useState(false);
  useEffect(() => {
    const m = window.matchMedia(q);
    const u = () => setV(m.matches);
    u();
    m.addEventListener("change", u);
    return () => m.removeEventListener("change", u);
  }, [q]);
  return v;
}

export function useWebGLSupport() {
  const [ok, setOk] = useState<boolean | null>(null);
  useEffect(() => {
    try {
      const c = document.createElement("canvas");
      setOk(!!(c.getContext("webgl2") || c.getContext("webgl")));
    } catch {
      setOk(false);
    }
  }, []);
  return ok;
}
