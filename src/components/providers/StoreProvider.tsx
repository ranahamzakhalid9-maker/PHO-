"use client";
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { STORE_PRODUCTS } from "@/data/storeCatalog";
import { CATEGORIES, DEFAULT_CONTENT, LEGACY_COUPONS } from "@/data/business";
import type { Category, Coupon, Product, SiteContent } from "@/lib/types";

interface StoreCtx {
  products: Product[];
  categories: Category[];
  coupons: Coupon[];
  content: SiteContent;
  live: boolean; // true when products come from Firestore
}

const Ctx = createContext<StoreCtx>({
  products: STORE_PRODUCTS,
  categories: CATEGORIES,
  coupons: LEGACY_COUPONS,
  content: DEFAULT_CONTENT,
  live: false,
});

export function StoreProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[] | null>(null);
  const [categories, setCategories] = useState<Category[] | null>(null);
  const [coupons, setCoupons] = useState<Coupon[] | null>(null);
  const [content, setContent] = useState<SiteContent | null>(null);

  useEffect(() => {
    if (process.env.NEXT_PUBLIC_DISABLE_LIVE_CATALOG === "true") return;
    let unsubs: (() => void)[] = [];
    let cancelled = false;
    // Defer Firebase until the browser is idle so it never competes with first paint.
    const start = async () => {
      const m = await import("@/lib/catalog");
      if (cancelled) return;
      unsubs = [m.watchProducts(setProducts), m.watchCategories(setCategories), m.watchCoupons(setCoupons), m.watchContent(setContent)];
    };
    const w = window as Window & { requestIdleCallback?: (cb: () => void) => number };
    const id = w.requestIdleCallback ? w.requestIdleCallback(start) : window.setTimeout(start, 600);
    return () => {
      cancelled = true;
      if (!w.requestIdleCallback) clearTimeout(id);
      unsubs.forEach((u) => u());
    };
  }, []);

  const value = useMemo(
    () => ({
      products: products ?? STORE_PRODUCTS,
      categories: categories ?? CATEGORIES,
      coupons: coupons ?? LEGACY_COUPONS,
      content: content ?? DEFAULT_CONTENT,
      live: !!products,
    }),
    [products, categories, coupons, content],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useStore = () => useContext(Ctx);
