"use client";
/**
 * What the shopper is looking at right now (product page / quick view): product, chosen pack and quantity.
 * Not a cart: nothing here is ever ordered. Barkat Chacha reads it to explain the live price of the
 * current selection; the real basket stays in `useCart`.
 */
import { create } from "zustand";

export type Viewing = { productId: string; variantIndex: number; qty: number; source: "page" | "quickview" };

interface ViewingState {
  current: Viewing | null;
  set: (v: Viewing) => void;
  clear: (source: Viewing["source"]) => void;
}

export const useViewing = create<ViewingState>()((set) => ({
  current: null,
  set: (v) => set({ current: v }),
  clear: (source) => set((s) => (s.current?.source === source ? { current: null } : s)),
}));
