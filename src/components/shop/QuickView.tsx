"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { X, Check, MessageCircle } from "lucide-react";
import { cn, pctOff, productImage, rs } from "@/lib/utils";
import { productInquiry, waLink } from "@/lib/whatsapp";
import { useAddToCart } from "./useAddToCart";
import { QtyStepper } from "./CartPieces";
import { getLenis } from "@/components/providers/SmoothScroll";
import type { Product } from "@/lib/types";

export function QuickView({ product, onClose }: { product: Product | null; onClose: () => void }) {
  const [vi, setVi] = useState(0);
  const [qty, setQty] = useState(1);
  const addToCart = useAddToCart();

  useEffect(() => {
    setVi(0);
    setQty(1);
    if (!product) return;
    getLenis()?.stop();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      getLenis()?.start();
      window.removeEventListener("keydown", onKey);
    };
  }, [product, onClose]);

  const v = product?.variants[vi];

  return (
    <AnimatePresence>
      {product && (
        <motion.div className="fixed inset-0 z-[72] flex items-end justify-center bg-forest-950/55 backdrop-blur-sm md:items-center md:p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(e) => e.target === e.currentTarget && onClose()} data-lenis-prevent>
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={`Quick view: ${product.name}`}
            initial={{ y: 60, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 40, opacity: 0 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="relative grid grid-cols-1 max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-t-[32px] bg-cream-50 md:grid-cols-2 md:rounded-[32px]"
          >
            <button type="button" onClick={onClose} className="absolute right-4 top-4 z-10 grid size-10 place-items-center rounded-full bg-white shadow" aria-label="Close quick view">
              <X className="size-5" />
            </button>
            <div className="relative aspect-square bg-cream-100 md:aspect-auto">
              <Image src={productImage(product)} alt={product.name} fill sizes="(max-width:768px) 100vw, 450px" className="object-cover" />
            </div>
            <div className="flex flex-col gap-4 p-6 md:p-8">
              <p className="eyebrow text-sage-500">{product.category}</p>
              <h2 className="font-display text-3xl leading-tight md:text-4xl">{product.name}</h2>
              <p className="flex items-baseline gap-3">
                <span className="text-2xl font-extrabold text-forest-700">{rs(v?.price ?? product.price)}</span>
                {v && pctOff(v.price, v.originalPrice) > 0 && <span className="text-muted line-through">{rs(v.originalPrice)}</span>}
                <span className="text-xs text-muted">{product.unitRate}</span>
              </p>
              <p className="text-sm leading-relaxed text-muted">{product.description}</p>
              <div>
                <span className="label">Select Pack Size / Weight</span>
                <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Pack size">
                  {product.variants.map((x, i) => (
                    <button key={x.size} type="button" role="radio" aria-checked={i === vi} onClick={() => setVi(i)} className={cn("rounded-2xl border px-4 py-2.5 text-left transition-colors", i === vi ? "border-forest-800 bg-forest-800 text-cream-50" : "border-forest-900/15 bg-white hover:border-forest-700")}>
                      <span className="block text-sm font-bold">{x.size}</span>
                      <span className="text-xs opacity-75">{rs(x.price)}</span>
                    </button>
                  ))}
                </div>
              </div>
              <ul className="space-y-1.5 text-sm">
                {product.benefits.slice(0, 3).map((b) => (
                  <li key={b} className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-forest-600" />{b}</li>
                ))}
              </ul>
              <div className="mt-auto flex flex-wrap items-center gap-3 pt-2">
                <QtyStepper value={qty} onChange={(n) => setQty(Math.max(1, n))} />
                <button type="button" disabled={!product.inStock} onClick={() => { addToCart(product, v, qty); onClose(); }} className="btn btn-primary flex-1">
                  {product.inStock ? `Add to cart · ${rs((v?.price ?? product.price) * qty)}` : "Out of stock"}
                </button>
              </div>
              <div className="flex items-center justify-between text-sm">
                <Link href={`/shop/${product.slug}`} onClick={onClose} className="font-bold text-forest-700 underline-offset-4 hover:underline">View full details →</Link>
                <a href={waLink(productInquiry({ name: `${product.name} (${v?.size})`, netWeight: v?.size ?? product.netWeight, price: v?.price ?? product.price, category: product.category }, qty))} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-xs font-bold text-forest-600">
                  <MessageCircle className="size-4" /> Order on WhatsApp
                </a>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
