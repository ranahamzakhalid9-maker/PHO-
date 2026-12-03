"use client";
/**
 * Bright storefront-style home sections (hero, categories, why-us strip, best sellers, reviews).
 * Everything shown comes from the real catalog and business data: no invented products, prices or reviews.
 */
import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight, Leaf, MapPin, ShieldCheck, ShoppingCart, Sparkles, Star, Wheat, PackageCheck } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import { useAddToCart } from "@/components/shop/useAddToCart";
import { BUSINESS, TESTIMONIALS, TRUST_POINTS } from "@/data/business";
import { waLink } from "@/lib/whatsapp";
import { cn, productThumb, rs } from "@/lib/utils";
import type { Product } from "@/lib/types";

const up = (d = 0) => ({ initial: { opacity: 0, y: 24 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: "-40px" }, transition: { duration: 0.7, delay: d, ease: [0.16, 1, 0.3, 1] as const } });

function SectionTitle({ children, id }: { children: React.ReactNode; id?: string }) {
  return (
    <div className="flex items-center justify-center gap-3 md:gap-5">
      <span className="h-px w-10 bg-gradient-to-r from-transparent to-gold-500 md:w-40" />
      <h2 id={id} className="flex items-center gap-2 text-center font-display text-2xl font-semibold text-forest-900 md:text-[2rem]">
        <Leaf className="size-5 shrink-0 fill-sage-400 text-sage-500" />
        {children}
        <Leaf className="size-5 shrink-0 -scale-x-100 fill-sage-400 text-sage-500" />
      </h2>
      <span className="h-px w-10 bg-gradient-to-l from-transparent to-gold-500 md:w-40" />
    </div>
  );
}

/* ---------------------------------------------------------------- hero */
export function StoreHero() {
  const { products } = useStore();
  const by = (slug: string) => products.find((p) => p.slug === slug);
  const ghee = by("premium-desi-ghee");
  const left = by("stone-grounded-wheat-flour") ?? products[0];
  const right = by("premium-multigrain-flour") ?? products[1];
  return (
    <section className="relative isolate overflow-hidden pt-[118px] md:pt-[132px]" aria-labelledby="hero-title">
      <Image src="/images/lifestyle/green-fields.webp" alt="" fill priority sizes="100vw" className="-z-20 object-cover object-bottom" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-cream-50/95 via-cream-50/60 to-transparent" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-cream-50 via-transparent to-gold-100/30" />
      <motion.div aria-hidden className="pointer-events-none absolute -left-10 top-40 -z-10 text-sage-400/60" animate={{ rotate: [0, 12, 0], y: [0, -10, 0] }} transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}>
        <Leaf className="size-24 fill-current" />
      </motion.div>

      <div className="container-x grid grid-cols-1 items-center gap-10 pb-10 md:pb-12 lg:min-h-[500px] lg:grid-cols-2">
        <div className="text-center lg:text-left">
          <motion.h1 id="hero-title" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }} className="font-display text-[clamp(2.6rem,6vw,4.6rem)] font-semibold leading-[1.02] tracking-[-0.02em] text-forest-900">
            Nature&apos;s Goodness.
            <span className="mt-2 block font-script text-[0.92em] font-bold leading-[1.1] tracking-normal text-forest-700 sm:whitespace-nowrap lg:text-[0.8em]">Delivered to Your Home.</span>
          </motion.h1>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.35, duration: 0.8 }} className="mt-5 flex items-center justify-center gap-3 font-display text-lg font-semibold text-forest-800 md:text-2xl lg:justify-start">
            <span className="h-px w-8 bg-forest-800/50" />Pure · Stone-Ground · Natural<span className="h-px w-8 bg-forest-800/50" />
          </motion.p>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.45, duration: 0.8 }} className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-forest-900/75 md:text-base lg:mx-0">
            Stone-ground chakki atta, multigrain flour and pure Desi Ghee, delivered to your doorstep.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55, duration: 0.8 }} className="mt-8 flex flex-col items-center gap-4 lg:items-start">
            <Link href="/shop" className="group inline-flex items-center gap-3 rounded-2xl bg-forest-800 px-8 py-4 font-display text-xl font-semibold text-cream-50 shadow-[0_18px_40px_-16px_rgba(13,58,36,0.7)] transition-all hover:-translate-y-0.5 hover:bg-forest-700">
              <ShoppingCart className="size-6" />Shop Now<ArrowRight className="size-5 transition-transform group-hover:translate-x-1" />
            </Link>
            <p className="flex items-center gap-2 text-sm font-semibold text-forest-900"><MapPin className="size-5 fill-forest-800 text-cream-50" />Islamabad &amp; Rawalpindi Delivery · Cash on Delivery</p>
          </motion.div>
        </div>

        {/* product composition: real product photos */}
        <div className="relative mx-auto h-[300px] w-full max-w-[560px] sm:h-[380px] lg:h-[440px]">
          <div className="absolute inset-x-2 bottom-2 h-10 rounded-[50%] bg-earth-700/25 blur-xl" />
          <div className="absolute inset-x-0 bottom-6 h-8 rounded-full bg-gradient-to-b from-earth-500 to-earth-700 shadow-[inset_0_2px_0_rgba(255,255,255,0.25)]" />
          {left && <HeroPack p={left} className="bottom-12 left-[2%] w-[36%] -rotate-6" delay={0.25} />}
          {right && <HeroPack p={right} className="bottom-12 right-[2%] w-[36%] rotate-6" delay={0.35} />}
          {ghee && <HeroPack p={ghee} className="bottom-10 left-1/2 z-10 w-[44%] -translate-x-1/2" delay={0.1} big />}
          <motion.div
            initial={{ scale: 0, rotate: -40 }} animate={{ scale: 1, rotate: 0 }} transition={{ delay: 0.7, type: "spring", stiffness: 140, damping: 12 }}
            className="absolute right-0 top-0 z-20 grid size-24 place-items-center rounded-full bg-forest-800 text-center text-cream-50 shadow-xl ring-4 ring-sage-400 ring-offset-4 ring-offset-cream-50/0 md:size-32"
          >
            <span className="font-display leading-none"><Leaf className="mx-auto mb-1 size-5 fill-sage-400 text-sage-400 md:size-6" /><b className="block text-2xl md:text-3xl">100%</b><span className="text-sm md:text-base">Natural</span></span>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

function HeroPack({ p, className, delay, big }: { p: Product; className: string; delay: number; big?: boolean }) {
  return (
    <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ delay, duration: 0.9, ease: [0.16, 1, 0.3, 1] }} className={cn("absolute", className)}>
      <Link href={`/shop/${p.slug}`} className="group block">
        <motion.span animate={{ y: [0, big ? -8 : -5, 0] }} transition={{ duration: big ? 4 : 5, repeat: Infinity, ease: "easeInOut", delay }} className="relative block aspect-[4/5] overflow-hidden rounded-[22px] border-4 border-white bg-cream-100 shadow-[0_30px_50px_-20px_rgba(13,58,36,0.55)] transition-transform duration-500 group-hover:scale-[1.03]">
          <Image src={productThumb(p)} alt={p.name} fill sizes="(max-width:768px) 45vw, 260px" className="object-cover" priority={big} />
        </motion.span>
      </Link>
    </motion.div>
  );
}

/* ---------------------------------------------------------- categories */
export function StoreCategories() {
  const { categories, products } = useStore();
  const tiles = [
    ...categories.map((c) => ({ href: `/shop?category=${c.slug}`, name: c.name, image: c.image, n: products.filter((p) => p.categorySlug === c.slug || p.category === c.name).length })),
    { href: "/shop", name: "All Products", image: products[0] ? productThumb(products[0]) : "", n: products.length },
  ];
  return (
    <section className="container-x py-12 md:py-16" aria-labelledby="cat-title">
      <SectionTitle id="cat-title">Shop by Categories</SectionTitle>
      <div className="mx-auto mt-8 grid max-w-5xl grid-cols-3 gap-2 sm:gap-3 md:gap-5">
        {tiles.map((t, i) => (
          <motion.div key={t.href} {...up(i * 0.08)}>
            <Link href={t.href} className="group flex h-full flex-col items-center rounded-[18px] border border-gold-300/60 bg-gradient-to-b from-white to-gold-100/70 p-2 text-center sm:rounded-[22px] sm:p-3 shadow-[0_14px_34px_-24px_rgba(13,58,36,0.5)] transition-all hover:-translate-y-1 hover:border-gold-400 hover:shadow-[0_22px_44px_-22px_rgba(227,162,26,0.6)] md:p-4">
              <span className="relative block aspect-[4/3] w-full overflow-hidden rounded-2xl bg-cream-100">
                {t.image && <Image src={t.image} alt="" fill sizes="(max-width:768px) 50vw, 320px" className="object-cover transition-transform duration-700 group-hover:scale-110" />}
              </span>
              <span className="mt-2 font-display text-sm font-semibold leading-tight text-forest-900 sm:mt-3 sm:text-lg md:text-xl">{t.name}</span>
              <span className="text-[10px] font-semibold text-muted sm:text-xs">{t.n} product{t.n === 1 ? "" : "s"} <ArrowRight className="inline size-3 transition-transform group-hover:translate-x-1" /></span>
            </Link>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------ why strip */
const TRUST_ICONS = [Wheat, Sparkles, ShieldCheck, PackageCheck];
export function WhyStrip() {
  return (
    <section className="container-x pb-12 md:pb-16" aria-labelledby="why-strip-title">
      <motion.div {...up()} className="grid grid-cols-2 items-center gap-y-6 rounded-[28px] border border-sage-300 bg-gradient-to-r from-sage-100 via-cream-50 to-sage-100 px-4 py-7 shadow-[0_14px_34px_-26px_rgba(13,58,36,0.6)] md:grid-cols-5 md:px-8">
        <h2 id="why-strip-title" className="col-span-2 text-center font-display text-2xl font-semibold leading-tight text-forest-900 md:col-span-1 md:text-left md:text-[1.65rem]">
          Why Choose <span className="block">Pure Harvest Organics?</span>
        </h2>
        {TRUST_POINTS.map((t, i) => {
          const I = TRUST_ICONS[i] ?? Leaf;
          return (
            <div key={t.title} className="flex flex-col items-center gap-2 px-2 text-center md:border-l md:border-forest-900/15">
              <span className="grid size-12 place-items-center rounded-full bg-forest-800 text-gold-300 shadow-md"><I className="size-6" /></span>
              <b className="font-display text-base leading-tight text-forest-900">{t.title}</b>
              <span className="text-xs text-muted">{t.body}</span>
            </div>
          );
        })}
      </motion.div>
    </section>
  );
}

/* ---------------------------------------------------------- best sellers */
export function BestSellers() {
  const { products } = useStore();
  const add = useAddToCart();
  const list = (products.filter((p) => p.bestseller).length >= 4 ? products.filter((p) => p.bestseller) : products).slice(0, 4);
  return (
    <section className="container-x pb-14 md:pb-20" aria-labelledby="best-title">
      <SectionTitle id="best-title">Our Best Sellers</SectionTitle>
      <div className="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="grid grid-cols-2 items-start gap-3 md:grid-cols-4 md:gap-4 lg:col-span-7">
          {list.map((p, i) => {
            const v = p.variants[0];
            return (
              <motion.article key={p.id} {...up(i * 0.07)} className="group flex flex-col rounded-[22px] border border-gold-300/60 bg-gradient-to-b from-white to-cream-100 p-2.5 text-center shadow-[0_14px_30px_-24px_rgba(13,58,36,0.55)] transition-all hover:-translate-y-1 hover:shadow-[0_22px_40px_-22px_rgba(227,162,26,0.6)] md:p-3">
                <Link href={`/shop/${p.slug}`} className="relative block aspect-square overflow-hidden rounded-2xl bg-cream-100">
                  <Image src={productThumb(p)} alt={p.name} fill sizes="(max-width:768px) 50vw, 200px" className="object-cover transition-transform duration-700 group-hover:scale-110" />
                </Link>
                <Link href={`/shop/${p.slug}`} className="mt-2.5 line-clamp-2 min-h-[2.5em] text-[13px] font-bold leading-tight text-forest-900 hover:text-forest-600">{p.name}</Link>
                <span className="text-xs text-muted">({v?.size ?? p.netWeight})</span>
                <span className="mx-auto mt-1.5 rounded-full bg-forest-700 px-3 py-0.5 text-xs font-extrabold text-cream-50">{rs(v?.price ?? p.price)}</span>
                <button type="button" disabled={!p.inStock} onClick={() => add(p, v)} className="mt-2.5 inline-flex items-center justify-center gap-1.5 rounded-xl bg-forest-900 px-3 py-2 text-xs font-bold text-cream-50 transition-colors hover:bg-forest-700 disabled:opacity-50">
                  {p.inStock ? <>Add to Cart <ShoppingCart className="size-3.5" /></> : "Out of stock"}
                </button>
              </motion.article>
            );
          })}
        </div>

        <motion.div {...up(0.15)} className="relative isolate min-h-[260px] overflow-hidden rounded-[28px] bg-forest-800 p-7 text-cream-50 shadow-[0_24px_50px_-26px_rgba(13,58,36,0.8)] md:p-9 lg:col-span-5">
          <Image src="/images/lifestyle/roti-thali.webp" alt="" fill sizes="(max-width:1024px) 100vw, 40vw" className="-z-20 object-cover" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-forest-900 via-forest-900/85 to-forest-900/20" />
          <p className="font-script text-4xl font-bold leading-[1.05] text-cream-50 md:text-5xl">Goodness Your<br />Family Deserves.</p>
          <p className="mt-4 max-w-[16rem] text-sm leading-relaxed text-cream-50/85 md:text-base">Bring home the purity of Pure Harvest Organics. Order in a minute on WhatsApp.</p>
          <a href={waLink("Assalam-o-Alaikum! I would like to place an order with Pure Harvest Organic.")} target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex items-center gap-2 rounded-full bg-gold-400 px-5 py-3 font-bold text-forest-950 shadow-lg transition-transform hover:-translate-y-0.5">
            <WhatsAppIcon className="size-5" />Order on WhatsApp
          </a>
        </motion.div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------- reviews */
export function ReviewsStrip() {
  return (
    <section id="reviews" className="scroll-mt-28 bg-gradient-to-b from-cream-50 to-gold-100/60 py-12 md:py-16" aria-labelledby="rev-title">
      <div className="container-x grid grid-cols-1 items-center gap-5 lg:grid-cols-[220px_1fr]">
        <div className="text-center lg:text-left">
          <p className="flex justify-center gap-1 text-gold-500 lg:justify-start">{Array.from({ length: 5 }, (_, i) => <Star key={i} className="size-5 fill-current" />)}</p>
          <h2 id="rev-title" className="mt-2 font-display text-3xl font-semibold leading-tight text-forest-900">What Our Customers Say?</h2>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {TESTIMONIALS.map((t, i) => (
            <motion.figure key={t.name} {...up(i * 0.08)} className="flex gap-4 rounded-[22px] border border-gold-300/60 bg-white/90 p-4 shadow-[0_14px_30px_-24px_rgba(13,58,36,0.5)]">
              <span className="grid size-14 shrink-0 place-items-center rounded-full bg-gradient-to-br from-forest-700 to-forest-900 font-display text-xl text-gold-300 ring-2 ring-gold-300">{t.name.replace("Dr. ", "")[0]}</span>
              <div className="min-w-0">
                <blockquote className="line-clamp-3 text-sm leading-snug text-forest-900">&ldquo;{t.comment}&rdquo;</blockquote>
                <figcaption className="mt-1.5 text-xs font-semibold text-muted">{t.name} · {t.city}</figcaption>
                <p className="mt-1 flex gap-0.5 text-gold-500" aria-label={`${t.rating} out of 5 stars`}>{Array.from({ length: t.rating }, (_, k) => <Star key={k} className="size-3.5 fill-current" />)}</p>
              </div>
            </motion.figure>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------- whatsapp float */
export function WhatsAppFloat() {
  return (
    <a href={waLink("Assalam-o-Alaikum! I have a question about Pure Harvest Organic products.")} target="_blank" rel="noopener noreferrer" aria-label={`Chat with us on WhatsApp (${BUSINESS.phoneDisplay})`} data-story-hide className="group fixed bottom-5 right-4 z-40 flex items-center gap-2 md:bottom-6 md:right-6">
      <span className="hidden rounded-2xl bg-forest-900 px-4 py-2 text-sm font-bold leading-tight text-cream-50 shadow-lg md:block">Chat with us<br />on WhatsApp</span>
      <span className="relative grid size-14 place-items-center rounded-full bg-[#25D366] text-white shadow-[0_12px_30px_-8px_rgba(37,211,102,0.8)] transition-transform group-hover:scale-110 md:size-16">
        <span className="absolute inset-0 animate-ping rounded-full bg-[#25D366]/40" />
        <WhatsAppIcon className="relative size-8 md:size-9" />
      </span>
    </a>
  );
}

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.07c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.62.71.23 1.36.2 1.87.12.57-.08 1.76-.72 2.01-1.42.25-.7.25-1.29.17-1.42-.07-.12-.27-.2-.57-.35ZM12.05 21.5h-.01a9.4 9.4 0 0 1-4.8-1.31l-.34-.2-3.56.93.95-3.47-.22-.36A9.42 9.42 0 0 1 12.05 2.6a9.4 9.4 0 0 1 6.67 2.77 9.37 9.37 0 0 1 2.76 6.67c0 5.2-4.23 9.45-9.43 9.45Zm8.03-17.48A11.3 11.3 0 0 0 12.05.7C5.8.7.7 5.78.7 12.04c0 2 .52 3.95 1.52 5.67L.6 23.6l6.03-1.58a11.33 11.33 0 0 0 5.42 1.38h.01c6.25 0 11.34-5.09 11.35-11.35 0-3.03-1.18-5.88-3.33-8.03Z" />
    </svg>
  );
}

