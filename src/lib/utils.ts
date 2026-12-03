import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function rs(n: number) {
  return `Rs. ${Math.round(n).toLocaleString("en-PK")}`;
}

export function pctOff(price: number, original: number) {
  if (!original || original <= price) return 0;
  return Math.round(((original - price) / original) * 100);
}

export function productImage(p: { localImage?: string; image: string }) {
  return p.localImage || p.image;
}

export function productThumb(p: { localThumb?: string; localImage?: string; image: string }) {
  return p.localThumb || p.localImage || p.image;
}

/** Normalise Pakistani mobile numbers: accepts 03XXXXXXXXX, +923XXXXXXXXX, 923XXXXXXXXX. */
export function isValidPkPhone(v: string) {
  const d = v.replace(/[\s-]/g, "");
  return /^(\+?92|0)3\d{9}$/.test(d);
}

export function newOrderId() {
  // Legacy format was `#PHO-2026-XXXX` (4 random digits → collisions & guessable).
  // Keep the same prefix/shape for CRM compatibility but use 8 unguessable characters.
  const year = new Date().getFullYear();
  const alphabet = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
  const bytes = new Uint8Array(8);
  crypto.getRandomValues(bytes);
  const suffix = Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("");
  return `#PHO-${year}-${suffix}`;
}

export function orderDocId(orderId: string) {
  return orderId.replace("#", "").trim();
}
