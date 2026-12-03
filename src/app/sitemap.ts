import type { MetadataRoute } from "next";
import { LEGACY_PRODUCTS } from "@/data/products";
const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://pure-harvest-online-store.vercel.app";
export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const pages = ["", "/shop", "/categories", "/about", "/faq", "/contact", "/policies", "/track"].map((p) => ({ url: `${SITE}${p}`, lastModified: now, priority: p === "" ? 1 : 0.7 }));
  return [...pages, ...LEGACY_PRODUCTS.map((p) => ({ url: `${SITE}/shop/${p.slug}`, lastModified: now, priority: 0.9 }))];
}
