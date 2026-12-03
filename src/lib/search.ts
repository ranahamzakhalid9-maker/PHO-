import type { Product } from "./types";

export function searchProducts(products: Product[], q: string) {
  const terms = q.toLowerCase().trim().split(/\s+/).filter(Boolean);
  if (!terms.length) return products;
  return products
    .map((p) => {
      const hay = [p.name, p.category, p.description, p.ingredients, ...(p.tags || []), ...p.variants.map((v) => v.size)].join(" ").toLowerCase();
      const name = p.name.toLowerCase();
      let score = 0;
      for (const t of terms) {
        if (!hay.includes(t)) return { p, score: -1 };
        score += name.includes(t) ? 3 : 1;
      }
      return { p, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((x) => x.p);
}
