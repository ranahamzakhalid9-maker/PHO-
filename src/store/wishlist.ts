"use client";
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

interface WishState {
  ids: string[];
  toggle: (id: string) => void;
  has: (id: string) => boolean;
  set: (ids: string[]) => void;
}

export const useWishlist = create<WishState>()(
  persist(
    (set, get) => ({
      ids: [],
      toggle: (id) => set((s) => ({ ids: s.ids.includes(id) ? s.ids.filter((x) => x !== id) : [...s.ids, id] })),
      has: (id) => get().ids.includes(id),
      set: (ids) => set({ ids }),
    }),
    { name: "ph-wishlist-v2", storage: createJSONStorage(() => localStorage) },
  ),
);
