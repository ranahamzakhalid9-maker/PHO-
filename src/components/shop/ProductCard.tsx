"use client";
import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { Heart, Eye, Plus, Leaf } from "lucide-react";
import { useWishlist } from "@/store/wishlist";
import { useHydrated } from "@/lib/hooks";
import { cn, pctOff, productImage, rs } from "@/lib/utils";
import { useAddToCart } from "./useAddToCart";
import type { Product } from "@/lib/types";

export function ProductCard({ product: p, onQuickView, index = 0, priority = false }: { product: Product; onQuickView?: (p: Product) => void; index?: number; priority?: boolean }) {
  const hydrated = useHydrated();
  const wished = useWishlist((s) => s.ids.includes(p.id));
  const toggle = useWishlist((s) => s.toggle);
  const addToCart = useAddToCart();
  const [vi, setVi] = useState(0);
  const v = p.variants[vi] ?? p.variants[0];
  const off = pctOff(v?.price ?? p.price, v?.originalPrice ?? p.originalPrice);

  // subtle 3D tilt on pointer (mouse only)
  const ref = useRef<HTMLDivElement>(null);
  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);
  const rx = useSpring(useTransform(my, [0, 1], [5, -5]), { stiffness: 150, damping: 18 });
  const ry = useSpring(useTransform(mx, [0, 1], [-6, 6]), { stiffness: 150, damping: 18 });
  const glareX = useTransform(mx, [0, 1], ["0%", "100%"]);

  return (
    <motion.article
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.8, delay: (index % 4) * 0.08, ease: [0.16, 1, 0.3, 1] }}
      className="group relative flex flex-col"
    >
      <motion.div
        ref={ref}
        style={{ rotateX: rx, rotateY: ry, transformPerspective: 900 }}
        onPointerMove={(e) => {
          if (e.pointerType !== "mouse" || !ref.current) return;
          const r = ref.current.getBoundingClientRect();
          mx.set((e.clientX - r.left) / r.width);
          my.set((e.clientY - r.top) / r.height);
        }}
        onPointerLeave={() => {
          mx.set(0.5);
          my.set(0.5);
        }}
        className="relative aspect-[4/5] overflow-hidden rounded-[28px] bg-cream-100 shadow-[0_18px_40px_-28px_rgba(13,58,36,0.55)] ring-1 ring-forest-900/5 transition-shadow duration-500 group-hover:shadow-[0_28px_60px_-24px_rgba(227,162,26,0.65)] group-hover:ring-gold-400/60"
      >
        <Link href={`/shop/${p.slug}`} aria-label={p.name} className="absolute inset-0">
          <Image
            src={productImage(p)}
            alt={p.name}
            fill
            priority={priority}
            sizes="(max-width: 640px) 90vw, (max-width: 1024px) 45vw, 25vw"
            className="object-cover transition-transform duration-[1.2s] ease-[var(--ease-out-expo)] group-hover:scale-[1.07]"
          />
        </Link>
        <motion.span
          aria-hidden
          style={{ left: glareX }}
          className="pointer-events-none absolute top-0 h-full w-1/2 -translate-x-1/2 bg-gradient-to-r from-transparent via-white/25 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        />
        <div className="pointer-events-none absolute left-3 top-3 flex flex-col gap-1.5">
          {off > 0 && <span className="rounded-full bg-gold-400 px-2.5 py-1 text-[11px] font-extrabold text-forest-950">−{off}%</span>}
          {p.bestseller && <span className="rounded-full bg-forest-800 px-2.5 py-1 text-[11px] font-bold text-cream-50">Bestseller</span>}
          {!p.inStock && <span className="rounded-full bg-white px-2.5 py-1 text-[11px] font-bold text-destructive">Out of stock</span>}
        </div>
        <button
          type="button"
          onClick={() => toggle(p.id)}
          aria-pressed={hydrated && wished}
          aria-label={hydrated && wished ? `Remove ${p.name} from wishlist` : `Save ${p.name} to wishlist`}
          className="absolute right-3 top-3 grid size-10 place-items-center rounded-full bg-white/85 backdrop-blur transition-transform hover:scale-110"
        >
          <Heart className={cn("size-[18px] transition-colors", hydrated && wished ? "fill-destructive text-destructive" : "text-forest-900")} />
        </button>
        <div className="absolute inset-x-3 bottom-3 flex translate-y-0 gap-2 transition-all duration-500 ease-[var(--ease-out-expo)] md:translate-y-[130%] md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100 md:group-focus-within:translate-y-0 md:group-focus-within:opacity-100">
          {onQuickView && (
            <button type="button" onClick={() => onQuickView(p)} className="flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-white/90 text-xs font-bold text-forest-900 backdrop-blur hover:bg-white">
              <Eye className="size-4" /> Quick view
            </button>
          )}
          <button
            type="button"
            disabled={!p.inStock}
            onClick={() => addToCart(p, v)}
            className="flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-forest-800 text-xs font-bold text-cream-50 hover:bg-forest-700 disabled:opacity-50"
          >
            <Plus className="size-4" /> Add {v?.size}
          </button>
        </div>
      </motion.div>
      <div className="px-1 pt-4">
        <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-sage-500">
          <Leaf className="size-3" /> {p.category}
        </p>
        <h3 className="mt-1.5 font-display text-xl leading-tight md:text-[1.35rem]">
          <Link href={`/shop/${p.slug}`} className="link-underline">{p.name}</Link>
        </h3>
        <div className="mt-2 flex items-center justify-between gap-2">
          <p className="flex items-baseline gap-2">
            <span className="text-lg font-extrabold text-forest-700">{rs(v?.price ?? p.price)}</span>
            {off > 0 && <span className="text-sm text-muted line-through">{rs(v?.originalPrice ?? p.originalPrice)}</span>}
          </p>
          <span className="text-[11px] text-muted">{p.unitRate}</span>
        </div>
        {p.variants.length > 1 && (
          <div className="mt-3 flex flex-wrap gap-1.5" role="radiogroup" aria-label={`${p.name} pack size`}>
            {p.variants.map((x, i) => (
              <button
                key={x.size}
                type="button"
                role="radio"
                aria-checked={i === vi}
                onClick={() => setVi(i)}
                className={cn(
                  "rounded-full border px-3 py-1 text-xs font-semibold transition-colors",
                  i === vi ? "border-forest-800 bg-forest-800 text-cream-50" : "border-forest-900/15 text-forest-900 hover:border-forest-700",
                )}
              >
                {x.size}
              </button>
            ))}
          </div>
        )}
      </div>
    </motion.article>
  );
}
