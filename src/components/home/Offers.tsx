"use client";
import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { motion } from "motion/react";
import { Copy, Check, Ticket, ArrowRight } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import { useCart } from "@/store/cart";
import { pctOff, productThumb, rs } from "@/lib/utils";
import ShinyText from "@/components/reactbits/ShinyText";

export function Offers() {
  const { coupons, products } = useStore();
  const applyCoupon = useCart((s) => s.applyCoupon);
  const current = useCart((s) => s.coupon);
  const [copied, setCopied] = useState(false);
  const welcome = coupons.find((c) => c.active && c.code === "WELCOME10") ?? coupons.find((c) => c.active);
  const deals = [...products]
    .map((p) => ({ p, off: Math.max(...p.variants.map((v) => pctOff(v.price, v.originalPrice))) }))
    .filter((x) => x.off > 0)
    .sort((a, b) => b.off - a.off);

  if (!welcome && deals.length === 0) return null;

  return (
    <section className="bg-gradient-to-b from-earth-100 to-cream-50 py-24 md:py-36" aria-labelledby="offer-title">
      <div className="container-x grid grid-cols-1 gap-6 lg:grid-cols-12">
        {welcome && (
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            className="relative overflow-hidden rounded-[36px] bg-gradient-to-br from-gold-300 via-gold-400 to-gold-500 p-8 shadow-[0_30px_60px_-30px_rgba(227,162,26,0.8)] text-forest-950 md:p-12 lg:col-span-7"
          >
            <div className="pointer-events-none absolute -right-20 -top-20 size-72 rounded-full border-[40px] border-forest-950/5" />
            <div className="pointer-events-none absolute -bottom-24 right-24 size-56 rounded-full border-[30px] border-forest-950/5" />
            <p className="eyebrow flex items-center gap-2"><Ticket className="size-4" /> Special Offer</p>
            <h2 id="offer-title" className="mt-5 max-w-lg font-display text-4xl leading-[1] md:text-6xl">
              New to Pure Harvest? <em className="italic">{welcome.percent}% off</em> your first order.
            </h2>
            <p className="mt-4 max-w-md text-sm text-forest-950/75">Apply coupon code at checkout. Valid on all organic products.</p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(welcome.code).catch(() => undefined);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 2200);
                }}
                className="group flex items-center gap-3 rounded-2xl border-2 border-dashed border-forest-950/40 bg-cream-50/40 px-5 py-3 font-mono text-xl font-bold tracking-[0.2em]"
                aria-label={`Copy coupon code ${welcome.code}`}
              >
                <ShinyText text={welcome.code} color="#072a1a" shineColor="#fff8e0" speed={3} />
                {copied ? <Check className="size-5" /> : <Copy className="size-5 opacity-60 group-hover:opacity-100" />}
              </button>
              <button type="button" disabled={current === welcome.code} onClick={() => applyCoupon(welcome.code, welcome.percent)} className="btn btn-primary">
                {current === welcome.code ? (<><Check className="size-4" /> Applied to your cart</>) : "Apply to my cart"}
              </button>
            </div>
          </motion.div>
        )}
        <div className="flex flex-col gap-4 lg:col-span-5">
          <p className="eyebrow text-sage-500">Current prices — below regular rates</p>
          {deals.slice(0, 3).map(({ p, off }, i) => (
            <motion.div key={p.id} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7, delay: i * 0.1 }}>
              <Link href={`/shop/${p.slug}`} className="group flex items-center gap-4 rounded-[24px] border border-earth-500/15 bg-white p-3 pr-3 transition-shadow sm:pr-5 hover:shadow-lg">
                <span className="relative size-20 shrink-0 overflow-hidden rounded-2xl bg-cream-100">
                  <Image src={productThumb(p)} alt="" fill sizes="80px" className="object-cover transition-transform duration-700 group-hover:scale-110" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-display text-lg">{p.name}</span>
                  <span className="text-sm"><b className="text-forest-700">{rs(p.price)}</b> <s className="text-muted">{rs(p.originalPrice)}</s></span>
                </span>
                <span className="shrink-0 whitespace-nowrap rounded-full bg-forest-800 px-3 py-1.5 text-xs font-extrabold text-gold-300">up to −{off}%</span>
                <ArrowRight className="hidden size-4 shrink-0 text-muted transition-transform group-hover:translate-x-1 sm:block" />
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
