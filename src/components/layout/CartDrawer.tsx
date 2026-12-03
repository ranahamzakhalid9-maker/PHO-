"use client";
import Link from "next/link";
import Image from "next/image";
import { useEffect } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ShoppingBag, Trash2, X, ArrowRight } from "lucide-react";
import { useCart, cartTotals } from "@/store/cart";
import { PRICING } from "@/data/business";
import { rs } from "@/lib/utils";
import { QtyStepper } from "@/components/shop/CartPieces";
import { getLenis } from "@/components/providers/SmoothScroll";
import { useHydrated } from "@/lib/hooks";

export function CartDrawer() {
  const hydrated = useHydrated();
  const { lines, drawerOpen, openDrawer, setQty, remove, couponPercent } = useCart();
  const t = cartTotals(lines, couponPercent, PRICING.delivery.standard);

  useEffect(() => {
    if (!drawerOpen) return;
    getLenis()?.stop();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && openDrawer(false);
    window.addEventListener("keydown", onKey);
    return () => {
      getLenis()?.start();
      window.removeEventListener("keydown", onKey);
    };
  }, [drawerOpen, openDrawer]);

  return (
    <AnimatePresence>
      {hydrated && drawerOpen && (
        <motion.div className="fixed inset-0 z-[75]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-forest-950/50 backdrop-blur-sm" onClick={() => openDrawer(false)} />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Shopping cart"
            className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-cream-50 shadow-2xl"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            data-lenis-prevent
          >
            <header className="flex items-center justify-between border-b border-forest-900/10 px-6 py-5">
              <h2 className="font-display text-2xl">Your Basket <span className="text-base text-muted">({t.count})</span></h2>
              <button type="button" onClick={() => openDrawer(false)} className="grid size-10 place-items-center rounded-full hover:bg-forest-900/5" aria-label="Close cart">
                <X className="size-5" />
              </button>
            </header>
            {lines.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center">
                <div className="grid size-20 place-items-center rounded-full bg-sage-100"><ShoppingBag className="size-8 text-forest-700" /></div>
                <p className="font-display text-2xl">Your Cart is Empty</p>
                <p className="text-sm text-muted">Discover naturally grown fresh organic harvest today.</p>
                <Link href="/shop" onClick={() => openDrawer(false)} className="btn btn-primary mt-2">Explore Products</Link>
              </div>
            ) : (
              <>
                <ul className="flex-1 space-y-3 overflow-y-auto p-4">
                  <AnimatePresence initial={false}>
                    {lines.map((l) => (
                      <motion.li key={l.key} layout initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30, height: 0 }} className="flex gap-4 rounded-3xl bg-white p-3">
                        <Link href={`/shop/${l.slug}`} onClick={() => openDrawer(false)} className="relative size-24 shrink-0 overflow-hidden rounded-2xl bg-cream-100">
                          <Image src={l.image} alt={l.baseName} fill sizes="96px" className="object-cover" />
                        </Link>
                        <div className="flex min-w-0 flex-1 flex-col">
                          <p className="font-display text-lg leading-tight">{l.baseName}</p>
                          <p className="text-xs text-muted">{l.size} · {rs(l.price)}</p>
                          <div className="mt-auto flex items-center justify-between pt-2">
                            <QtyStepper size="sm" value={l.quantity} onChange={(n) => setQty(l.key, n)} />
                            <span className="font-bold text-forest-700">{rs(l.price * l.quantity)}</span>
                          </div>
                        </div>
                        <button type="button" onClick={() => remove(l.key)} className="self-start p-1 text-muted hover:text-destructive" aria-label={`Remove ${l.name}`}>
                          <Trash2 className="size-4" />
                        </button>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>
                <footer className="space-y-3 border-t border-forest-900/10 p-6">
                  <div className="flex justify-between text-sm"><span className="text-muted">Subtotal</span><span className="font-bold">{rs(t.subtotal)}</span></div>
                  {t.discount > 0 && <div className="flex justify-between text-sm text-forest-600"><span>Coupon discount</span><span className="font-bold">− {rs(t.discount)}</span></div>}
                  <p className="text-xs text-muted">Delivery from {rs(PRICING.delivery.standard)} — calculated at checkout. Islamabad & Rawalpindi only.</p>
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <Link href="/cart" onClick={() => openDrawer(false)} className="btn btn-ghost text-forest-800">View cart</Link>
                    <Link href="/checkout" onClick={() => openDrawer(false)} className="btn btn-primary">Checkout <ArrowRight className="size-4" /></Link>
                  </div>
                </footer>
              </>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
