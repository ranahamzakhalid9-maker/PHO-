"use client";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Box, Check, Heart, ImageIcon, MessageCircle, Share2, Truck, ShieldCheck, Clock, MapPin, Zap } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import { useWishlist } from "@/store/wishlist";
import { useViewing } from "@/store/viewing";
import { useHydrated, useWebGLSupport } from "@/lib/hooks";
import { cn, pctOff, productImage, rs } from "@/lib/utils";
import { productInquiry, waLink } from "@/lib/whatsapp";
import { useAddToCart } from "./useAddToCart";
import { QtyStepper } from "./CartPieces";
import { ProductCard } from "./ProductCard";
import { QuickView } from "./QuickView";
import { has3DModel } from "@/components/three/textures";
import { useRouter } from "next/navigation";
import type { Product } from "@/lib/types";

const Viewer3D = dynamic(() => import("@/components/three/ProductViewer3D"), { ssr: false, loading: () => <div className="grid h-full place-items-center text-sm text-muted">Loading 3D…</div> });

const TABS = [
  { k: "description", l: "Description" },
  { k: "ingredients", l: "Ingredients & Origin" },
  { k: "usage", l: "How to Use & Storage" },
  { k: "delivery", l: "Delivery" },
] as const;

export function ProductDetail({ slug, initial }: { slug: string; initial?: Product }) {
  const { products } = useStore();
  const p = products.find((x) => x.slug === slug) ?? initial;
  const hydrated = useHydrated();
  const webgl = useWebGLSupport();
  const router = useRouter();
  const wished = useWishlist((s) => (p ? s.ids.includes(p.id) : false));
  const toggle = useWishlist((s) => s.toggle);
  const addToCart = useAddToCart();
  const [vi, setVi] = useState(0);
  const [qty, setQty] = useState(1);
  const [mode, setMode] = useState<"photo" | "3d">("photo");
  const [tab, setTab] = useState<(typeof TABS)[number]["k"]>("description");
  const [copied, setCopied] = useState(false);
  const [qv, setQv] = useState<Product | null>(null);
  const closeQv = useCallback(() => setQv(null), []);
  const setViewing = useViewing((s) => s.set);
  const clearViewing = useViewing((s) => s.clear);
  const pid = p?.id;
  // tell Barkat Chacha which product, pack and quantity are selected (he only reads it)
  useEffect(() => {
    if (pid) setViewing({ productId: pid, variantIndex: vi, qty, source: "page" });
  }, [pid, vi, qty, setViewing]);
  useEffect(() => () => clearViewing("page"), [clearViewing]);

  if (!p) {
    return (
      <div className="container-x py-40 text-center">
        <h1 className="font-display text-5xl">Product not found</h1>
        <Link href="/shop" className="btn btn-primary mt-8">Back to shop</Link>
      </div>
    );
  }

  const v = p.variants[vi] ?? p.variants[0];
  const price = v?.price ?? p.price;
  const orig = v?.originalPrice ?? p.originalPrice;
  const off = pctOff(price, orig);
  const can3D = has3DModel(p.slug) && webgl !== false;
  const related = products.filter((x) => x.id !== p.id).sort((a, b) => Number(b.categorySlug === p.categorySlug) - Number(a.categorySlug === p.categorySlug)).slice(0, 3);
  const outOfStock = !p.inStock || (v?.stock !== undefined && v.stock <= 0);
  // only tabs with something to show (new products have no description yet; nothing is made up for them)
  const tabs = TABS.filter((t) => (t.k === "description" ? !!(p.detailedDescription || p.benefits.length) : t.k === "usage" ? !!(p.howToUse || p.storageInstructions) : true));
  const cur = tabs.some((t) => t.k === tab) ? tab : tabs[0].k;

  const share = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try { await navigator.share({ title: p.name, url }); return; } catch { /* cancelled */ }
    }
    await navigator.clipboard?.writeText(url).catch(() => undefined);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <>
      <section className="container-x pb-20 pt-28 md:pt-36">
        <nav aria-label="Breadcrumb" className="mb-8 text-xs font-semibold text-muted">
          <Link href="/" className="hover:text-forest-800">Home</Link> / <Link href="/shop" className="hover:text-forest-800">Shop</Link> / <Link href={`/shop?category=${p.categorySlug}`} className="hover:text-forest-800">{p.category}</Link> / <span className="text-forest-800" aria-current="page">{p.name}</span>
        </nav>
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
          {/* media */}
          <div className="lg:sticky lg:top-28 lg:self-start">
            <div className="relative aspect-square overflow-hidden rounded-[36px] bg-[radial-gradient(circle_at_50%_35%,#fffaf0,#fde7b0_60%,#f6d58f)]" data-lenis-prevent={mode === "3d" ? true : undefined}>
              <AnimatePresence mode="wait">
                {mode === "photo" ? (
                  <motion.div key="photo" className="absolute inset-0" initial={{ opacity: 0, scale: 1.04 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.6 }}>
                    <Image src={productImage(p)} alt={p.name} fill priority sizes="(max-width:1024px) 100vw, 55vw" className="object-cover" />
                  </motion.div>
                ) : (
                  <motion.div key="3d" className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                    <Viewer3D slug={p.slug} />
                  </motion.div>
                )}
              </AnimatePresence>
              {off > 0 && <span className="absolute left-5 top-5 rounded-full bg-gold-400 px-3 py-1.5 text-xs font-extrabold text-forest-950">Save {off}%</span>}
              {can3D && (
                <div className="absolute right-4 top-4 flex rounded-full bg-white/85 p-1 shadow backdrop-blur" role="tablist" aria-label="Media view">
                  <button type="button" role="tab" aria-selected={mode === "photo"} onClick={() => setMode("photo")} className={cn("flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-bold", mode === "photo" ? "bg-forest-800 text-cream-50" : "text-forest-900")}><ImageIcon className="size-3.5" />Photo</button>
                  <button type="button" role="tab" aria-selected={mode === "3d"} onClick={() => setMode("3d")} className={cn("flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-bold", mode === "3d" ? "bg-forest-800 text-cream-50" : "text-forest-900")}><Box className="size-3.5" />3D view</button>
                </div>
              )}
            </div>
            {mode === "3d" && <p className="mt-3 text-center text-xs text-muted">Interactive 3D representation built from the product&apos;s actual pack artwork — not a scanned model.</p>}
          </div>

          {/* info */}
          <div>
            <p className="eyebrow text-sage-500">{[p.category, p.origin].filter(Boolean).join(" · ")}</p>
            <h1 className="mt-3 font-display text-[clamp(2.4rem,5vw,4.2rem)] font-medium leading-[0.95] tracking-[-0.035em]">{p.name}</h1>
            {p.description && <p className="mt-5 text-[15px] leading-relaxed text-muted md:text-base">{p.description}</p>}

            <div className="mt-7 flex flex-wrap items-baseline gap-3">
              <span className="font-display text-5xl text-forest-700">{rs(price)}</span>
              {off > 0 && <span className="text-lg text-muted line-through">{rs(orig)}</span>}
              <span className="rounded-full bg-sage-100 px-3 py-1 text-xs font-bold text-forest-700">{p.unitRate}</span>
            </div>
            <p className={cn("mt-2 flex items-center gap-2 text-sm font-semibold", outOfStock ? "text-destructive" : "text-forest-600")}>
              <span className={cn("size-2 rounded-full", outOfStock ? "bg-destructive" : "bg-chart-2")} />
              {outOfStock ? "Currently out of stock" : p.stockStatus}
            </p>

            <fieldset className="mt-8">
              <legend className="label">Select Pack Size / Weight</legend>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3" role="radiogroup">
                {p.variants.map((x, i) => (
                  <button key={x.size} type="button" role="radio" aria-checked={i === vi} onClick={() => setVi(i)} className={cn("relative rounded-2xl border p-4 text-left transition-all", i === vi ? "border-forest-800 bg-forest-800 text-cream-50 shadow-lg" : "border-forest-900/15 bg-white hover:border-forest-700")}>
                    <span className="block font-display text-xl">{x.size}</span>
                    <span className="text-sm font-bold">{rs(x.price)}</span>
                    {pctOff(x.price, x.originalPrice) > 0 && <span className={cn("ml-2 text-xs line-through", i === vi ? "text-cream-50/60" : "text-muted")}>{rs(x.originalPrice)}</span>}
                    {i === vi && <Check className="absolute right-3 top-3 size-4 text-gold-300" />}
                  </button>
                ))}
              </div>
            </fieldset>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <QtyStepper value={qty} onChange={(n) => setQty(Math.max(1, Math.min(99, n)))} />
              <button type="button" disabled={outOfStock} onClick={() => addToCart(p, v, qty)} className="btn btn-primary min-w-[200px] flex-1">
                Add to cart · {rs(price * qty)}
              </button>
              <button type="button" onClick={() => toggle(p.id)} aria-pressed={hydrated && wished} aria-label={hydrated && wished ? "Remove from wishlist" : "Save to wishlist"} className="grid size-12 place-items-center rounded-full border border-forest-900/15 bg-white">
                <Heart className={cn("size-5", hydrated && wished && "fill-destructive text-destructive")} />
              </button>
            </div>
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button type="button" disabled={outOfStock} onClick={() => { addToCart(p, v, qty); router.push("/checkout"); }} className="btn btn-gold"><Zap className="size-4" /> Buy now</button>
              <a href={waLink(productInquiry({ name: `${p.name} (${v?.size})`, netWeight: v?.size ?? p.netWeight, price, category: p.category }, qty))} target="_blank" rel="noopener noreferrer" className="btn btn-ghost text-forest-800"><MessageCircle className="size-4" /> Order on WhatsApp</a>
            </div>

            <ul className="mt-8 grid grid-cols-2 gap-3 text-xs">
              {[
                { I: Truck, t: "Islamabad & Pindi", d: "Doorstep delivery" },
                { I: ShieldCheck, t: "Cash on Delivery", d: "Pay when it arrives" },
                { I: Clock, t: "Shelf life", d: p.shelfLife },
                { I: MapPin, t: "Origin", d: p.origin },
              ].filter((x) => x.d).map(({ I, t, d }) => (
                <li key={t} className="flex items-center gap-3 rounded-2xl bg-cream-100 p-3">
                  <I className="size-5 shrink-0 text-forest-700" />
                  <span><b className="block text-forest-900">{t}</b><span className="text-muted">{d}</span></span>
                </li>
              ))}
            </ul>

            <div className="mt-10">
              <div className="flex gap-1 overflow-x-auto border-b border-forest-900/10" role="tablist" aria-label="Product information">
                {tabs.map((t) => (
                  <button key={t.k} type="button" role="tab" id={`tab-${t.k}`} aria-selected={cur === t.k} aria-controls={`panel-${t.k}`} onClick={() => setTab(t.k)} className={cn("relative whitespace-nowrap px-4 py-3 text-sm font-bold", cur === t.k ? "text-forest-900" : "text-muted hover:text-forest-800")}>
                    {t.l}
                    {cur === t.k && <motion.span layoutId="pd-tab" className="absolute inset-x-2 -bottom-px h-0.5 bg-gold-500" />}
                  </button>
                ))}
              </div>
              <div id={`panel-${cur}`} role="tabpanel" aria-labelledby={`tab-${cur}`} className="py-6 text-[15px] leading-relaxed text-forest-900/80">
                {cur === "description" && (
                  <>
                    {p.detailedDescription && <p>{p.detailedDescription}</p>}
                    {p.benefits.length > 0 && (
                      <>
                        <p className="label mt-6">Key Benefits</p>
                        <ul className="space-y-2">
                          {p.benefits.map((b) => <li key={b} className="flex gap-3"><Check className="mt-1 size-4 shrink-0 text-forest-600" />{b}</li>)}
                        </ul>
                      </>
                    )}
                  </>
                )}
                {cur === "ingredients" && (
                  <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {([["Ingredients", p.ingredients], ["Origin", p.origin], ["Net weight options", p.netWeight], ["Shelf life", p.shelfLife]] as const)
                      .filter(([, d]) => d)
                      .map(([t, d]) => <div key={t}><dt className="label">{t}</dt><dd>{d}</dd></div>)}
                  </dl>
                )}
                {cur === "usage" && (
                  <dl className="space-y-4">
                    {p.howToUse && <div><dt className="label">How to use</dt><dd>{p.howToUse}</dd></div>}
                    {p.storageInstructions && <div><dt className="label">Storage tip</dt><dd>{p.storageInstructions}</dd></div>}
                  </dl>
                )}
                {cur === "delivery" && (
                  <div className="space-y-3">
                    {p.deliveryInfo && <p>{p.deliveryInfo}</p>}
                    <p>Standard delivery (3–5 business days): <b>Rs. 150</b> · Express delivery (1–2 business days): <b>Rs. 250</b>.</p>
                    <p>We only deliver in Islamabad and Rawalpindi.</p>
                  </div>
                )}
              </div>
              {p.tags.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {p.tags.map((t) => <Link key={t} href={`/shop?q=${encodeURIComponent(t)}`} className="rounded-full bg-cream-100 px-3 py-1 text-xs font-semibold text-forest-800 hover:bg-sage-200">#{t}</Link>)}
                </div>
              )}
              <button type="button" onClick={share} className="mt-6 flex items-center gap-2 text-sm font-bold text-forest-700"><Share2 className="size-4" />{copied ? "Link copied!" : "Share this product"}</button>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-cream-100 py-20 md:py-28" aria-labelledby="related-title">
        <div className="container-x">
          <h2 id="related-title" className="font-display text-4xl md:text-5xl">You May Also Like</h2>
          <div className="mt-10 grid grid-cols-1 gap-x-5 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((r, i) => <ProductCard key={r.id} product={r} index={i} onQuickView={setQv} />)}
          </div>
        </div>
      </section>

      {/* mobile sticky buy bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-3 border-t border-forest-900/10 bg-cream-50/95 p-3 backdrop-blur md:hidden">
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs text-muted">{p.name} · {v?.size}</p>
          <p className="font-bold text-forest-700">{rs(price * qty)}</p>
        </div>
        <button type="button" disabled={outOfStock} onClick={() => addToCart(p, v, qty)} className="btn btn-primary px-5 py-3">Add to cart</button>
      </div>
      <QuickView product={qv} onClose={closeQv} />
    </>
  );
}
