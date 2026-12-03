"use client";
import {
  collection,
  doc,
  onSnapshot,
  setDoc,
  deleteDoc,
  getDocs,
  writeBatch,
  getDoc,
  addDoc,
} from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { db, storage } from "./firebase";
import { LEGACY_PRODUCTS } from "@/data/products";
import { CATEGORIES, LEGACY_COUPONS, DEFAULT_CONTENT } from "@/data/business";
import type { Category, Coupon, Product, SiteContent } from "./types";

/**
 * Data source strategy (non-destructive):
 *  - The legacy site hard-codes its catalog in JS; Firestore has NO `products` collection yet.
 *  - We read Firestore `products` / `categories` / `coupons` / `settings/site` live.
 *  - If a collection is empty or unreadable we fall back to the verbatim legacy data.
 *  - Nothing is ever written automatically. Seeding happens only from /admin after explicit confirmation.
 */

export function normalizeProduct(p: Partial<Product> & { id: string }): Product {
  const legacy = LEGACY_PRODUCTS.find((x) => x.id === p.id || x.slug === p.slug);
  const variants = (p.variants && p.variants.length ? p.variants : legacy?.variants) ?? [];
  const first = variants[0];
  return {
    ...(legacy ?? ({} as Product)),
    ...p,
    variants,
    price: p.price ?? first?.price ?? 0,
    originalPrice: p.originalPrice ?? first?.originalPrice ?? 0,
    gallery: p.gallery && p.gallery.length ? p.gallery : [p.image ?? legacy?.image ?? ""],
    benefits: p.benefits ?? [],
    tags: p.tags ?? [],
    // keep optimized local copy only if the image is still the original one
    localImage: p.image && legacy && p.image !== legacy.image ? undefined : legacy?.localImage,
    localThumb: p.image && legacy && p.image !== legacy.image ? undefined : legacy?.localThumb,
  } as Product;
}

export function watchProducts(cb: (p: Product[] | null) => void) {
  return onSnapshot(
    collection(db(), "products"),
    (s) => {
      if (s.empty) return cb(null);
      const list = s.docs
        .map((d) => normalizeProduct({ ...(d.data() as Product), id: (d.data() as Product).id ?? d.id }))
        .filter((p) => p.active !== false)
        .sort((a, b) => Number(a.id) - Number(b.id) || a.name.localeCompare(b.name));
      cb(list);
    },
    () => cb(null),
  );
}

export function watchAllProductsAdmin(cb: (p: Product[]) => void, onErr?: (e: Error) => void) {
  return onSnapshot(
    collection(db(), "products"),
    (s) => cb(s.docs.map((d) => normalizeProduct({ ...(d.data() as Product), id: (d.data() as Product).id ?? d.id }))),
    (e) => onErr?.(e),
  );
}

export function watchCategories(cb: (c: Category[] | null) => void) {
  return onSnapshot(
    collection(db(), "categories"),
    (s) => cb(s.empty ? null : s.docs.map((d) => d.data() as Category).sort((a, b) => a.order - b.order)),
    () => cb(null),
  );
}

export function watchCoupons(cb: (c: Coupon[] | null) => void) {
  return onSnapshot(
    collection(db(), "coupons"),
    (s) => cb(s.empty ? null : s.docs.map((d) => d.data() as Coupon)),
    () => cb(null),
  );
}

export function watchContent(cb: (c: SiteContent | null) => void) {
  return onSnapshot(
    doc(db(), "settings", "site"),
    (s) => cb(s.exists() ? ({ ...DEFAULT_CONTENT, ...(s.data() as SiteContent) }) : null),
    () => cb(null),
  );
}

// ---------- admin writes ----------
export async function saveProduct(p: Product) {
  const clean = JSON.parse(JSON.stringify({ ...p, updatedAt: new Date().toISOString() }));
  delete clean.localImage;
  delete clean.localThumb;
  await setDoc(doc(db(), "products", p.id), clean);
}
export const deleteProduct = (id: string) => deleteDoc(doc(db(), "products", id));
export const saveCategory = (c: Category) => setDoc(doc(db(), "categories", c.slug), c);
export const deleteCategory = (slug: string) => deleteDoc(doc(db(), "categories", slug));
export const saveCoupon = (c: Coupon) => setDoc(doc(db(), "coupons", c.code.toUpperCase()), { ...c, code: c.code.toUpperCase() });
export const deleteCoupon = (code: string) => deleteDoc(doc(db(), "coupons", code));
export const saveContent = (c: SiteContent) => setDoc(doc(db(), "settings", "site"), c);

export async function uploadProductImage(file: File, productId: string) {
  const path = `products/${productId}/${Date.now()}-${file.name.replace(/[^a-z0-9.\-_]/gi, "_")}`;
  const r = ref(storage(), path);
  await uploadBytes(r, file, { contentType: file.type });
  return getDownloadURL(r);
}

/** Collections the seeder may populate. Refuses to touch a collection that already has documents. */
export async function seedFromLegacy() {
  const report: string[] = [];
  const targets: [string, { id: string; data: object }[]][] = [
    ["products", LEGACY_PRODUCTS.map(({ localImage: _l, localThumb: _t, ...p }) => ({ id: p.id, data: { ...p, active: true } }))],
    ["categories", CATEGORIES.map((c) => ({ id: c.slug, data: c }))],
    ["coupons", LEGACY_COUPONS.map((c) => ({ id: c.code, data: c }))],
  ];
  for (const [name, docs] of targets) {
    const existing = await getDocs(collection(db(), name));
    if (!existing.empty) {
      report.push(`${name}: skipped (already has ${existing.size} docs)`);
      continue;
    }
    const b = writeBatch(db());
    docs.forEach((d) => b.set(doc(db(), name, d.id), d.data));
    await b.commit();
    report.push(`${name}: seeded ${docs.length} docs`);
  }
  const site = await getDoc(doc(db(), "settings", "site"));
  if (!site.exists()) {
    await setDoc(doc(db(), "settings", "site"), DEFAULT_CONTENT);
    report.push("settings/site: seeded");
  } else report.push("settings/site: skipped (exists)");
  return report;
}

export async function subscribeNewsletter(email: string) {
  await addDoc(collection(db(), "subscribers"), { email: email.toLowerCase().trim(), createdAt: new Date().toISOString(), source: "website" });
}

export async function sendContactMessage(m: { name: string; phone: string; email: string; subject: string; message: string }) {
  await addDoc(collection(db(), "messages"), { ...m, createdAt: new Date().toISOString(), status: "new" });
}
