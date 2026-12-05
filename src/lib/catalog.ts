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
import { STORE_PRODUCTS } from "@/data/storeCatalog";
import { CATEGORIES, LEGACY_COUPONS, DEFAULT_CONTENT } from "@/data/business";
import type { Category, Coupon, Product, SiteContent } from "./types";

/**
 * Storefront collections. Deliberately separate from `products`, which belongs to the
 * management/CRM app (inventory: sku, stock, purchasePrice…). The storefront never reads or writes it.
 */
export const COL = {
  products: "storeProducts",
  categories: "storeCategories",
  coupons: "storeCoupons",
  settings: "storeSettings",
} as const;

/** Only documents shaped like a storefront product (variants with prices + an image) are shown. */
function isStorefrontProduct(d: Partial<Product>) {
  return typeof d.name === "string" && Array.isArray(d.variants) && d.variants.length > 0 && d.variants.every((v) => typeof v?.price === "number" && v.price > 0) && typeof d.image === "string" && d.image.length > 0;
}

/**
 * Data source strategy (non-destructive):
 *  - The legacy site hard-codes its catalog in JS. Firestore `products` is the CRM's inventory, NOT the shop catalog.
 *  - We read the storefront's own collections (see COL) live.
 *  - If a collection is empty or unreadable we fall back to the verbatim legacy data.
 *  - Nothing is ever written automatically. Seeding happens only from /admin after explicit confirmation.
 */

/**
 * Product pictures were replaced with sharper files under new names (-hd, then -v2), so no cached copy of an older
 * file is served. Database records may still hold an older local path: map it to the newest file for that product,
 * without anyone editing the database. Any other image path is left as it is.
 */
const IMG_VERSION = new Map(
  STORE_PRODUCTS.flatMap((p) => {
    const m = p.image.match(/^\/images\/products\/(.+?)(-hd|-v2)\.webp$/);
    return m ? [[m[1], m[2]] as const] : [];
  }),
);
export function hdImage(src: string | undefined): string | undefined {
  const m = src?.match(/^\/images\/products\/([a-z0-9-]+?)(-hd|-v2)?(-sm)?\.webp$/);
  const v = m && IMG_VERSION.get(m[1]);
  return v ? `/images/products/${m![1]}${v}${m![3] ?? ""}.webp` : src;
}

export function normalizeProduct(raw: Partial<Product> & { id: string }): Product {
  const p = { ...raw, image: hdImage(raw.image), gallery: raw.gallery?.map((g) => hdImage(g) ?? g) };
  const legacy = STORE_PRODUCTS.find((x) => x.id === p.id || x.slug === p.slug);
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
    collection(db(), COL.products),
    (s) => {
      const valid = s.docs.filter((d) => isStorefrontProduct(d.data() as Product));
      if (!valid.length) return cb(null);
      const list = valid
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
    collection(db(), COL.products),
    (s) => cb(s.docs.map((d) => normalizeProduct({ ...(d.data() as Product), id: (d.data() as Product).id ?? d.id }))),
    (e) => onErr?.(e),
  );
}

export function watchCategories(cb: (c: Category[] | null) => void) {
  return onSnapshot(
    collection(db(), COL.categories),
    (s) => cb(s.empty ? null : s.docs.map((d) => { const c = d.data() as Category; return { ...c, image: hdImage(c.image) ?? c.image }; }).sort((a, b) => a.order - b.order)),
    () => cb(null),
  );
}

export function watchCoupons(cb: (c: Coupon[] | null) => void) {
  return onSnapshot(
    collection(db(), COL.coupons),
    (s) => cb(s.empty ? null : s.docs.map((d) => d.data() as Coupon)),
    () => cb(null),
  );
}

export function watchContent(cb: (c: SiteContent | null) => void) {
  return onSnapshot(
    doc(db(), COL.settings, "site"),
    (s) => cb(s.exists() ? ({ ...DEFAULT_CONTENT, ...(s.data() as SiteContent) }) : null),
    () => cb(null),
  );
}

// ---------- admin writes ----------
export async function saveProduct(p: Product) {
  const clean = JSON.parse(JSON.stringify({ ...p, updatedAt: new Date().toISOString() }));
  delete clean.localImage;
  delete clean.localThumb;
  await setDoc(doc(db(), COL.products, p.id), clean);
}
export const deleteProduct = (id: string) => deleteDoc(doc(db(), COL.products, id));
export const saveCategory = (c: Category) => setDoc(doc(db(), COL.categories, c.slug), c);
export const deleteCategory = (slug: string) => deleteDoc(doc(db(), COL.categories, slug));
export const saveCoupon = (c: Coupon) => setDoc(doc(db(), COL.coupons, c.code.toUpperCase()), { ...c, code: c.code.toUpperCase() });
export const deleteCoupon = (code: string) => deleteDoc(doc(db(), COL.coupons, code));
export const saveContent = (c: SiteContent) => setDoc(doc(db(), COL.settings, "site"), c);

export async function uploadProductImage(file: File, productId: string) {
  const path = `storeProducts/${productId}/${Date.now()}-${file.name.replace(/[^a-z0-9.\-_]/gi, "_")}`;
  const r = ref(storage(), path);
  await uploadBytes(r, file, { contentType: file.type });
  return getDownloadURL(r);
}

/** Collections the seeder may populate. Refuses to touch a collection that already has documents. */
export async function seedFromLegacy() {
  const report: string[] = [];
  const targets: [string, { id: string; data: object }[]][] = [
    [COL.products, STORE_PRODUCTS.map(({ localImage: _l, localThumb: _t, ...p }) => ({ id: p.id, data: { ...p, active: true } }))],
    [COL.categories, CATEGORIES.map((c) => ({ id: c.slug, data: c }))],
    [COL.coupons, LEGACY_COUPONS.map((c) => ({ id: c.code, data: c }))],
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
  const site = await getDoc(doc(db(), COL.settings, "site"));
  if (!site.exists()) {
    await setDoc(doc(db(), COL.settings, "site"), DEFAULT_CONTENT);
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

// ---------- catalog update (owner's new products + categories, 2026-12-05) ----------
const GHEE_OLD = "ghee";
const GHEE_NEW = { category: "Oils, Ghee & Sweeteners", categorySlug: "oils-ghee-sweeteners" };

export interface CatalogUpdatePlan {
  products: Product[];
  categories: Category[];
  moveGhee: string[]; // product doc ids still in the old Desi Ghee category
  removeGheeCategory: boolean;
}

/** What is still missing from the database. Read-only. Existing products are never part of it. */
export async function catalogUpdatePlan(): Promise<CatalogUpdatePlan> {
  const [ps, cs] = await Promise.all([getDocs(collection(db(), COL.products)), getDocs(collection(db(), COL.categories))]);
  const ids = new Set(ps.docs.map((d) => d.id));
  const slugs = new Set(ps.docs.map((d) => (d.data() as Product).slug));
  const catSlugs = new Set(cs.docs.map((d) => d.id));
  let next = Math.max(0, ...ps.docs.map((d) => Number(d.id)).filter((n) => Number.isFinite(n))) + 1;
  const { NEW_PRODUCTS } = await import("@/data/storeCatalog");
  const products = NEW_PRODUCTS.filter((p) => !slugs.has(p.slug)).map((p) => (ids.has(p.id) ? { ...p, id: String(next++) } : p));
  const categories = CATEGORIES.filter((c) => !catSlugs.has(c.slug));
  const moveGhee = ps.docs.filter((d) => (d.data() as Product).categorySlug === GHEE_OLD).map((d) => d.id);
  return { products, categories, moveGhee, removeGheeCategory: catSlugs.has(GHEE_OLD) };
}

/** Adds the missing products and categories, moves Desi Ghee to "Oils, Ghee & Sweeteners" (category fields only) and removes the old Desi Ghee category. */
export async function applyCatalogUpdate(plan: CatalogUpdatePlan) {
  const b = writeBatch(db());
  const now = new Date().toISOString();
  plan.categories.forEach((c) => b.set(doc(db(), COL.categories, c.slug), c));
  plan.products.forEach(({ localImage: _l, localThumb: _t, ...p }) => b.set(doc(db(), COL.products, p.id), { ...p, active: true, updatedAt: now }));
  plan.moveGhee.forEach((id) => b.update(doc(db(), COL.products, id), { ...GHEE_NEW, updatedAt: now }));
  if (plan.removeGheeCategory) b.delete(doc(db(), COL.categories, GHEE_OLD));
  await b.commit();
}
