/** Real pack-art textures used to wrap the procedural 3D packaging. Kept free of three.js imports so pages can check for a model without loading WebGL code. */
export const TEXTURES = {
  "premium-desi-wheat-flour": "/images/tex/premium-desi-wheat-flour.jpg",
  "desi-white-wheat-flour": "/images/tex/desi-white-wheat-flour.jpg",
  "stone-grounded-wheat-flour": "/images/tex/stone-grounded-wheat-flour.jpg",
  "brown-white-mixed-wheat-flour": "/images/tex/brown-white-mixed-wheat-flour.jpg",
  "premium-multigrain-flour": "/images/tex/premium-multigrain-flour.jpg",
  ghee: "/images/tex/ghee-label.jpg",
} as const;
export type PouchSlug = Exclude<keyof typeof TEXTURES, "ghee">;

export function has3DModel(slug: string) {
  return slug === "premium-desi-ghee" || slug in TEXTURES;
}
