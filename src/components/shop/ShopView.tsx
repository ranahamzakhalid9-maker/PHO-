"use client";
import { useCallback, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Search, SlidersHorizontal, X, MessageCircle } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import { searchProducts } from "@/lib/search";
import { ProductCard } from "./ProductCard";
import { QuickView } from "./QuickView";
import { cn, rs } from "@/lib/utils";
import { waLink } from "@/lib/whatsapp";
import type { Product } from "@/lib/types";

const SORTS = [
  { v: "featured", l: "Featured" },
  { v: "price-asc", l: "Price: Low to High" },
  { v: "price-desc", l: "Price: High to Low" },
  { v: "name", l: "Name: A–Z" },
  { v: "discount", l: "Biggest saving" },
];

export function ShopView() {
  const { products, categories } = useStore();
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [qv, setQv] = useState<Product | null>(null);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const closeQv = useCallback(() => setQv(null), []);

  const q = params.get("q") ?? "";
  const category = params.get("category") ?? "all";
  const sort = params.get("sort") ?? "featured";
  const inStock = params.get("stock") === "1";
  const maxAll = Math.max(...products.map((p) => p.price), 0);
  const max = Number(params.get("max") ?? maxAll) || maxAll;

  const setParam = (k: string, v: string | null) => {
    const next = new URLSearchParams(params.toString());
    if (v === null || v === "" || (k === "category" && v === "all")) next.delete(k);
    else next.set(k, v);
    router.replace(`${pathname}${next.size ? `?${next}` : ""}`, { scroll: false });
  };

  const list = useMemo(() => {
    let l = q ? searchProducts(products, q) : [...products];
    if (category !== "all") l = l.filter((p) => p.categorySlug === category);
    if (inStock) l = l.filter((p) => p.inStock);
    l = l.filter((p) => p.price <= max);
    const disc = (p: Product) => (p.originalPrice - p.price) / (p.originalPrice || 1);
    if (sort === "price-asc") l.sort((a, b) => a.price - b.price);
    if (sort === "price-desc") l.sort((a, b) => b.price - a.price);
    if (sort === "name") l.sort((a, b) => a.name.localeCompare(b.name));
    if (sort === "discount") l.sort((a, b) => disc(b) - disc(a));
    return l;
  }, [products, q, category, inStock, max, sort]);

  const activeCount = (q ? 1 : 0) + (category !== "all" ? 1 : 0) + (inStock ? 1 : 0) + (max < maxAll ? 1 : 0);

  const Filters = (
    <div className="space-y-8">
      <div>
        <p className="label">Category</p>
        <div className="flex flex-wrap gap-2 lg:flex-col lg:items-stretch">
          {[{ slug: "all", name: "All Available Harvest" }, ...categories].map((c) => {
            const count = c.slug === "all" ? products.length : products.filter((p) => p.categorySlug === c.slug).length;
            return (
              <button key={c.slug} type="button" onClick={() => setParam("category", c.slug)} aria-pressed={category === c.slug} className={cn("flex items-center justify-between gap-3 rounded-full border px-4 py-2.5 text-left text-sm font-semibold transition-colors lg:rounded-2xl", category === c.slug ? "border-forest-800 bg-forest-800 text-cream-50" : "border-forest-900/10 bg-white hover:border-forest-700")}>
                {c.name}
                <span className={cn("rounded-full px-2 text-xs", category === c.slug ? "bg-white/15" : "bg-cream-100")}>{count}</span>
              </button>
            );
          })}
        </div>
      </div>
      <div>
        <label htmlFor="max-price" className="label">Max price: <span className="text-forest-800">{rs(max)}</span></label>
        <input id="max-price" type="range" min={Math.min(...products.map((p) => p.price))} max={maxAll} step={50} value={max} onChange={(e) => setParam("max", e.target.value === String(maxAll) ? null : e.target.value)} className="w-full accent-forest-800" />
        <div className="mt-1 flex justify-between text-xs text-muted"><span>{rs(Math.min(...products.map((p) => p.price)))}</span><span>{rs(maxAll)}</span></div>
      </div>
      <label className="flex cursor-pointer items-center gap-3 text-sm font-semibold">
        <input type="checkbox" checked={inStock} onChange={(e) => setParam("stock", e.target.checked ? "1" : null)} className="size-5 accent-forest-800" />
        In stock only
      </label>
      {activeCount > 0 && (
        <button type="button" onClick={() => router.replace(pathname, { scroll: false })} className="text-sm font-bold text-destructive hover:underline">Reset all filters</button>
      )}
      <div className="rounded-3xl bg-forest-900 p-5 text-cream-50">
        <p className="font-display text-xl">Need help choosing the right flour or desi ghee?</p>
        <a href={waLink("Assalam-o-Alaikum, I need help selecting products from Pure Harvest Organic.")} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-gold-300">
          <MessageCircle className="size-4" /> WhatsApp Farm Help
        </a>
      </div>
    </div>
  );

  return (
    <div className="container-x py-12 md:py-16">
      <div className="mb-10 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="relative w-full md:max-w-md">
          <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted" />
          <input type="search" value={q} onChange={(e) => setParam("q", e.target.value)} placeholder="Search the harvest…" aria-label="Search products" className="field rounded-full pl-11" />
        </div>
        <div className="flex min-w-0 items-center gap-3">
          <button type="button" onClick={() => setFiltersOpen(true)} className="btn btn-ghost shrink-0 py-2.5 text-forest-900 lg:hidden">
            <SlidersHorizontal className="size-4" /> Filters {activeCount > 0 && <span className="grid size-5 place-items-center rounded-full bg-forest-800 text-[10px] text-cream-50">{activeCount}</span>}
          </button>
          <label htmlFor="sort" className="sr-only">Sort products</label>
          <select id="sort" value={sort} onChange={(e) => setParam("sort", e.target.value === "featured" ? null : e.target.value)} className="field w-auto min-w-0 max-w-full flex-1 rounded-full pr-10 font-semibold md:flex-none">
            {SORTS.map((s) => <option key={s.v} value={s.v}>{s.l}</option>)}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[260px_1fr]">
        <aside className="hidden lg:block" aria-label="Filters">
          <div className="sticky top-28">{Filters}</div>
        </aside>
        <div>
          <p className="mb-6 text-sm text-muted" aria-live="polite">
            Showing <b className="text-forest-900">{list.length}</b> of {products.length} products{q && <> for “<b className="text-forest-900">{q}</b>”</>}
          </p>
          {list.length === 0 ? (
            <div className="rounded-[32px] border border-dashed border-forest-900/20 p-14 text-center">
              <p className="font-display text-3xl">No Products Match Your Filters</p>
              <p className="mt-3 text-sm text-muted">Try adjusting the price range or clearing category filters to view our full organic harvest.</p>
              <button type="button" onClick={() => router.replace(pathname, { scroll: false })} className="btn btn-primary mt-6">Reset All Filters</button>
            </div>
          ) : (
            <motion.div layout className="grid grid-cols-1 gap-x-5 gap-y-12 sm:grid-cols-2 xl:grid-cols-3">
              <AnimatePresence mode="popLayout">
                {list.map((p, i) => (
                  <motion.div key={p.id} layout exit={{ opacity: 0, scale: 0.95 }}>
                    <ProductCard product={p} index={i} onQuickView={setQv} priority={i < 3} />
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>
          )}
        </div>
      </div>

      <AnimatePresence>
        {filtersOpen && (
          <motion.div className="fixed inset-0 z-[72] lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="absolute inset-0 bg-forest-950/50" onClick={() => setFiltersOpen(false)} />
            <motion.div role="dialog" aria-modal="true" aria-label="Filters" initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }} className="absolute inset-x-0 bottom-0 max-h-[85vh] overflow-y-auto rounded-t-[32px] bg-cream-50 p-6" data-lenis-prevent>
              <div className="mb-6 flex items-center justify-between">
                <p className="font-display text-2xl">Filters</p>
                <button type="button" onClick={() => setFiltersOpen(false)} className="grid size-10 place-items-center rounded-full bg-white" aria-label="Close filters"><X className="size-5" /></button>
              </div>
              {Filters}
              <button type="button" onClick={() => setFiltersOpen(false)} className="btn btn-primary mt-8 w-full">Show {list.length} products</button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      <QuickView product={qv} onClose={closeQv} />
    </div>
  );
}
