"use client";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Heart, ShoppingBag, Trash2, MessageCircle } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { useCart, cartTotals } from "@/store/cart";
import { useWishlist } from "@/store/wishlist";
import { useHydrated } from "@/lib/hooks";
import { PRICING } from "@/data/business";
import { rs } from "@/lib/utils";
import { CouponForm, QtyStepper } from "@/components/shop/CartPieces";
import { waLink } from "@/lib/whatsapp";

export default function CartPage() {
  const hydrated = useHydrated();
  const { lines, setQty, remove, couponPercent, coupon } = useCart();
  const toggleWish = useWishlist((s) => s.toggle);
  const t = cartTotals(lines, couponPercent, PRICING.delivery.standard);

  const waText = `Assalam-o-Alaikum, I want to order from Pure Harvest:\n\n${lines.map((l, i) => `${i + 1}. ${l.baseName} (${l.size}) × ${l.quantity} = Rs. ${(l.price * l.quantity).toLocaleString()}`).join("\n")}\n\nSubtotal: Rs. ${t.subtotal.toLocaleString()}${coupon ? `\nCoupon: ${coupon}` : ""}`;

  return (
    <>
      <PageHeader eyebrow="Your Basket" title="Your Cart" intro="Review your items and proceed to checkout." crumbs={[{ label: "Cart" }]} />
      <div className="container-x py-14">
        {!hydrated ? (
          <div className="h-64" />
        ) : lines.length === 0 ? (
          <div className="mx-auto max-w-md py-16 text-center">
            <div className="mx-auto grid size-24 place-items-center rounded-full bg-sage-100"><ShoppingBag className="size-10 text-forest-700" /></div>
            <h2 className="mt-6 font-display text-4xl">Your Cart is Empty</h2>
            <p className="mt-3 text-muted">Discover naturally grown fresh organic harvest today.</p>
            <Link href="/shop" className="btn btn-primary mt-8">Explore Products</Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1fr_400px]">
            <ul className="space-y-4">
              <AnimatePresence initial={false}>
                {lines.map((l) => (
                  <motion.li key={l.key} layout exit={{ opacity: 0, x: -40 }} className="flex gap-4 rounded-[28px] border border-forest-900/10 bg-white p-4 md:gap-6">
                    <Link href={`/shop/${l.slug}`} className="relative size-28 shrink-0 overflow-hidden rounded-2xl bg-cream-100 md:size-32">
                      <Image src={l.image} alt={l.baseName} fill sizes="128px" className="object-cover" />
                    </Link>
                    <div className="flex min-w-0 flex-1 flex-col gap-2">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-xs font-bold uppercase tracking-wider text-sage-500">{l.category}</p>
                          <Link href={`/shop/${l.slug}`} className="font-display text-xl leading-tight hover:underline md:text-2xl">{l.baseName}</Link>
                          <p className="text-sm text-muted">Pack: {l.size} · {rs(l.price)} each</p>
                        </div>
                        <p className="font-bold text-forest-700 md:text-lg">{rs(l.price * l.quantity)}</p>
                      </div>
                      <div className="mt-auto flex flex-wrap items-center justify-between gap-3">
                        <QtyStepper size="sm" value={l.quantity} onChange={(n) => setQty(l.key, n)} label={`Quantity of ${l.name}`} />
                        <div className="flex gap-4 text-xs font-bold">
                          <button type="button" onClick={() => { toggleWish(l.productId); remove(l.key); }} className="flex items-center gap-1.5 text-forest-700 hover:underline"><Heart className="size-3.5" />Save for later</button>
                          <button type="button" onClick={() => remove(l.key)} className="flex items-center gap-1.5 text-destructive hover:underline"><Trash2 className="size-3.5" />Remove</button>
                        </div>
                      </div>
                    </div>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
            <aside className="space-y-4 lg:sticky lg:top-28 lg:self-start">
              <div className="card space-y-4 p-6">
                <h2 className="font-display text-2xl">Cart Summary</h2>
                <dl className="space-y-3 text-sm">
                  <div className="flex justify-between"><dt className="text-muted">Subtotal ({t.count} items)</dt><dd className="font-bold">{rs(t.subtotal)}</dd></div>
                  <div className="flex justify-between"><dt className="text-muted">Delivery Charges</dt><dd className="font-bold">from {rs(t.delivery)}</dd></div>
                  {t.discount > 0 && <div className="flex justify-between text-forest-600"><dt>Discount ({coupon})</dt><dd className="font-bold">− {rs(t.discount)}</dd></div>}
                  <div className="flex items-baseline justify-between border-t border-forest-900/10 pt-3"><dt className="font-bold">Estimated total</dt><dd className="font-display text-3xl text-forest-800">{rs(t.total)}</dd></div>
                </dl>
                <CouponForm />
                <Link href="/checkout" className="btn btn-primary w-full">Proceed to Checkout <ArrowRight className="size-4" /></Link>
                <a href={waLink(waText)} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 text-sm font-bold text-forest-700"><MessageCircle className="size-4" />Directly send cart items to WhatsApp</a>
              </div>
              <p className="px-2 text-xs text-muted">We only deliver in Islamabad and Rawalpindi. Cash on Delivery available.</p>
            </aside>
          </div>
        )}
      </div>
    </>
  );
}
