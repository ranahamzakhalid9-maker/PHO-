"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Search, X } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import { searchProducts } from "@/lib/search";
import { productThumb, rs } from "@/lib/utils";
import { getLenis } from "@/components/providers/SmoothScroll";

const SUGGESTIONS = ["Stone ground", "Multigrain", "Desi ghee", "10 kg", "Chakki atta"];

export function SearchOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { products } = useStore();
  const router = useRouter();
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const results = useMemo(() => (q.trim() ? searchProducts(products, q) : products).slice(0, 6), [products, q]);

  useEffect(() => {
    if (!open) return;
    getLenis()?.stop();
    const t = setTimeout(() => input.current?.focus(), 50);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(t);
      getLenis()?.start();
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  const go = (href: string) => {
    onClose();
    setQ("");
    router.push(href);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[70] flex items-start justify-center bg-forest-950/55 p-3 pt-[10vh] backdrop-blur-md md:p-6 md:pt-[14vh]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={(e) => e.target === e.currentTarget && onClose()}
          data-lenis-prevent
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Search products"
            className="w-full max-w-2xl overflow-hidden rounded-[28px] bg-cream-50 shadow-2xl"
            initial={{ y: -30, scale: 0.97, opacity: 0 }}
            animate={{ y: 0, scale: 1, opacity: 1 }}
            exit={{ y: -20, scale: 0.98, opacity: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          >
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (results[active]) go(`/shop/${results[active].slug}`);
                else go(`/shop?q=${encodeURIComponent(q)}`);
              }}
              className="flex items-center gap-3 border-b border-forest-900/10 px-5"
            >
              <Search className="size-5 text-forest-700" />
              <input
                ref={input}
                value={q}
                onChange={(e) => {
                  setQ(e.target.value);
                  setActive(0);
                }}
                onKeyDown={(e) => {
                  if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(results.length - 1, a + 1)); }
                  if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(0, a - 1)); }
                }}
                placeholder="Search flour, atta, desi ghee…"
                className="h-16 flex-1 bg-transparent text-lg outline-none placeholder:text-muted/70"
                aria-label="Search"
                role="combobox"
                aria-expanded="true"
                aria-controls="search-results"
                aria-activedescendant={results[active] ? `sr-${results[active].id}` : undefined}
              />
              <button type="button" onClick={onClose} className="grid size-9 place-items-center rounded-full hover:bg-forest-900/5" aria-label="Close search">
                <X className="size-5" />
              </button>
            </form>
            {!q && (
              <div className="flex flex-wrap gap-2 px-5 pt-4">
                {SUGGESTIONS.map((s) => (
                  <button key={s} type="button" onClick={() => setQ(s)} className="rounded-full border border-forest-900/10 px-3 py-1.5 text-xs font-semibold text-forest-800 hover:border-forest-700 hover:bg-white">
                    {s}
                  </button>
                ))}
              </div>
            )}
            <ul id="search-results" role="listbox" className="max-h-[52vh] overflow-y-auto p-3">
              {results.length === 0 && <li className="px-3 py-10 text-center text-sm text-muted">No products match “{q}”.</li>}
              {results.map((p, i) => (
                <li key={p.id} id={`sr-${p.id}`} role="option" aria-selected={i === active}>
                  <button
                    type="button"
                    onMouseEnter={() => setActive(i)}
                    onClick={() => go(`/shop/${p.slug}`)}
                    className={`flex w-full items-center gap-4 rounded-2xl p-2.5 text-left transition-colors ${i === active ? "bg-white shadow-sm" : ""}`}
                  >
                    <span className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-cream-100">
                      <Image src={productThumb(p)} alt="" fill sizes="56px" className="object-cover" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-display text-lg leading-tight">{p.name}</span>
                      <span className="text-xs text-muted">{p.category} · {p.variants.map((v) => v.size).join(" / ")}</span>
                    </span>
                    <span className="text-sm font-bold text-forest-700">{rs(p.price)}</span>
                    <ArrowRight className={`size-4 transition-transform ${i === active ? "translate-x-0.5 text-gold-500" : "text-muted/50"}`} />
                  </button>
                </li>
              ))}
            </ul>
            <div className="flex items-center justify-between border-t border-forest-900/10 px-5 py-3 text-[11px] text-muted">
              <span>↑↓ to navigate · Enter to open · Esc to close</span>
              <button type="button" onClick={() => go(`/shop${q ? `?q=${encodeURIComponent(q)}` : ""}`)} className="font-bold text-forest-700 hover:underline">
                View all results
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
