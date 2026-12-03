"use client";
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { CartLine } from "@/lib/types";

interface CartState {
  lines: CartLine[];
  coupon: string | null;
  couponPercent: number;
  drawerOpen: boolean;
  add: (l: Omit<CartLine, "key" | "quantity">, qty?: number) => void;
  setQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
  clear: () => void;
  applyCoupon: (code: string, percent: number) => void;
  removeCoupon: () => void;
  openDrawer: (v?: boolean) => void;
}

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      coupon: null,
      couponPercent: 0,
      drawerOpen: false,
      add: (l, qty = 1) =>
        set((s) => {
          const key = `${l.productId}::${l.size}`;
          const existing = s.lines.find((x) => x.key === key);
          const lines = existing
            ? s.lines.map((x) => (x.key === key ? { ...x, quantity: Math.min(99, x.quantity + qty) } : x))
            : [...s.lines, { ...l, key, quantity: Math.max(1, qty) }];
          return { lines };
        }),
      setQty: (key, qty) =>
        set((s) => ({
          lines: qty <= 0 ? s.lines.filter((x) => x.key !== key) : s.lines.map((x) => (x.key === key ? { ...x, quantity: Math.min(99, qty) } : x)),
        })),
      remove: (key) => set((s) => ({ lines: s.lines.filter((x) => x.key !== key) })),
      clear: () => set({ lines: [], coupon: null, couponPercent: 0 }),
      applyCoupon: (code, percent) => set({ coupon: code, couponPercent: percent }),
      removeCoupon: () => set({ coupon: null, couponPercent: 0 }),
      openDrawer: (v = true) => set({ drawerOpen: v }),
    }),
    {
      name: "ph-cart-v2",
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ lines: s.lines, coupon: s.coupon, couponPercent: s.couponPercent }),
    },
  ),
);

export function cartTotals(lines: CartLine[], couponPercent: number, deliveryPrice: number) {
  const subtotal = lines.reduce((a, l) => a + l.price * l.quantity, 0);
  const count = lines.reduce((a, l) => a + l.quantity, 0);
  const delivery = subtotal > 0 ? deliveryPrice : 0;
  const discount = couponPercent ? Math.round(subtotal * (couponPercent / 100)) : 0;
  const total = Math.max(0, subtotal + delivery - discount);
  return { subtotal, count, delivery, discount, total };
}
