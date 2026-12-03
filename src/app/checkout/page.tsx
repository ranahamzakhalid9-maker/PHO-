"use client";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { AlertTriangle, ArrowLeft, Check, CreditCard, Loader2, Lock, MessageCircle, Smartphone, Truck, Wallet, Zap } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { useCart, cartTotals } from "@/store/cart";
import { useHydrated } from "@/lib/hooks";
import { useAuth } from "@/components/providers/AuthProvider";
import { BUSINESS, PRICING } from "@/data/business";
import { cn, isValidPkPhone, newOrderId, rs } from "@/lib/utils";
import { orderMessage, waLink } from "@/lib/whatsapp";
import { CouponForm } from "@/components/shop/CartPieces";
import type { DeliveryMethod, PaymentMethod, ShippingInfo } from "@/lib/types";

const STEPS = ["Shipping", "Delivery & Payment", "Review"];
const ADDR_KEY = "ph-saved-address";

export default function CheckoutPage() {
  const hydrated = useHydrated();
  const router = useRouter();
  const { user } = useAuth();
  const { lines, couponPercent, coupon, clear } = useCart();
  const [step, setStep] = useState(0);
  const [ship, setShip] = useState<ShippingInfo>({ fullName: "", phone: "", email: "", address: "", city: "Islamabad", state: "Islamabad Capital", postalCode: "" });
  const [save, setSave] = useState(true);
  const [errors, setErrors] = useState<Partial<Record<keyof ShippingInfo, string>>>({});
  const [delivery, setDelivery] = useState<DeliveryMethod>("standard");
  const [payment, setPayment] = useState<PaymentMethod>("cod");
  const [placing, setPlacing] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);
  const [orderId] = useState(() => (typeof window === "undefined" ? "" : newOrderId()));

  const t = cartTotals(lines, couponPercent, PRICING.delivery[delivery]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(ADDR_KEY);
      if (saved) setShip((s) => ({ ...s, ...JSON.parse(saved) }));
    } catch { /* ignore */ }
  }, []);
  useEffect(() => {
    if (user) setShip((s) => ({ ...s, fullName: s.fullName || user.displayName || "", email: s.email || user.email || "" }));
  }, [user]);

  const set = (k: keyof ShippingInfo) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const v = e.target.value;
    setShip((s) => ({ ...s, [k]: v, ...(k === "city" ? { state: v === "Rawalpindi" ? "Punjab (Rawalpindi)" : "Islamabad Capital" } : {}) }));
    setErrors((er) => ({ ...er, [k]: undefined }));
  };

  const validate = () => {
    const e: typeof errors = {};
    if (ship.fullName.trim().length < 2) e.fullName = "Please enter your full name.";
    if (!isValidPkPhone(ship.phone)) e.phone = "Enter a valid Pakistani mobile number, e.g. 03XX XXXXXXX.";
    if (ship.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(ship.email)) e.email = "Enter a valid email or leave it empty.";
    if (ship.address.trim().length < 8) e.address = "Please enter your complete address (house, street, area).";
    if (!PRICING.cities.includes(ship.city as (typeof PRICING.cities)[number])) e.city = "We only deliver in Islamabad and Rawalpindi.";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const input = useMemo(
    () => ({
      orderId,
      shippingInfo: { ...ship, phone: ship.phone.replace(/[\s-]/g, ""), fullName: ship.fullName.trim(), address: ship.address.trim(), email: ship.email.trim() },
      cartItems: lines,
      subtotal: t.subtotal,
      deliveryMethod: delivery,
      deliveryPrice: t.delivery,
      discountAmount: t.discount,
      couponCode: coupon,
      total: t.total,
      paymentMethod: payment,
      userId: user?.uid ?? null,
    }),
    [orderId, ship, lines, t, delivery, coupon, payment, user],
  );

  const place = async () => {
    setFailure(null);
    if (!validate()) { setStep(0); return; }
    setPlacing(true);
    try {
      if (save) localStorage.setItem(ADDR_KEY, JSON.stringify({ fullName: ship.fullName, phone: ship.phone, email: ship.email, address: ship.address, city: ship.city, state: ship.state, postalCode: ship.postalCode }));
      const { placeOrder } = await import("@/lib/orders");
      const id = await Promise.race([
        placeOrder(input),
        new Promise<never>((_, rej) => setTimeout(() => rej(new Error("timeout")), 15000)),
      ]);
      sessionStorage.setItem(`ph-order-${id}`, JSON.stringify({ ...input, placedAt: new Date().toISOString() }));
      clear();
      router.replace(`/order/${id}?new=1`);
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      setFailure(msg.includes("timeout") ? "We couldn't reach our order system (connection timed out)." : msg.includes("permission") ? "Our order system rejected this order. Please contact us on WhatsApp." : "We couldn't save your order right now.");
      setPlacing(false);
    }
  };

  if (!hydrated) return <div className="min-h-screen" />;

  if (lines.length === 0)
    return (
      <>
        <PageHeader title="Checkout" crumbs={[{ label: "Cart", href: "/cart" }, { label: "Checkout" }]} />
        <div className="container-x py-20 text-center">
          <p className="font-display text-3xl">Your cart is empty.</p>
          <Link href="/shop" className="btn btn-primary mt-6">Continue Shopping</Link>
        </div>
      </>
    );

  const Err = ({ k }: { k: keyof ShippingInfo }) => (errors[k] ? <p id={`err-${k}`} className="mt-1.5 text-xs font-semibold text-destructive">{errors[k]}</p> : null);
  const aria = (k: keyof ShippingInfo) => ({ "aria-invalid": !!errors[k] || undefined, "aria-describedby": errors[k] ? `err-${k}` : undefined });

  return (
    <>
      <PageHeader title="Checkout" intro="Complete your order by providing your details." crumbs={[{ label: "Cart", href: "/cart" }, { label: "Checkout" }]}>
        <ol className="mt-10 flex max-w-xl items-center gap-2" aria-label="Checkout progress">
          {STEPS.map((s, i) => (
            <li key={s} className="flex flex-1 items-center gap-2">
              <span className={cn("grid size-8 shrink-0 place-items-center rounded-full text-xs font-bold transition-colors", i <= step ? "bg-forest-800 text-cream-50" : "bg-white text-muted")} aria-current={i === step ? "step" : undefined}>
                {i < step ? <Check className="size-4" /> : i + 1}
              </span>
              <span className={cn("hidden text-xs font-bold sm:block", i <= step ? "text-forest-900" : "text-muted")}>{s}</span>
              {i < STEPS.length - 1 && <span className="h-px flex-1 bg-forest-900/15"><span className="block h-full bg-forest-800 transition-all duration-500" style={{ width: i < step ? "100%" : "0%" }} /></span>}
            </li>
          ))}
        </ol>
      </PageHeader>

      <div className="container-x grid grid-cols-1 gap-10 py-12 lg:grid-cols-[1fr_420px]">
        <div>
          <AnimatePresence mode="wait">
            {step === 0 && (
              <motion.form key="s0" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} noValidate onSubmit={(e) => { e.preventDefault(); if (validate()) setStep(1); }} className="card space-y-5 p-6 md:p-8">
                <h2 className="font-display text-3xl">Shipping Details</h2>
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div className="sm:col-span-2"><label htmlFor="fullName" className="label">Full name *</label><input id="fullName" autoComplete="name" className="field" value={ship.fullName} onChange={set("fullName")} placeholder="Enter your full name" {...aria("fullName")} /><Err k="fullName" /></div>
                  <div><label htmlFor="phone" className="label">Phone number *</label><input id="phone" type="tel" inputMode="tel" autoComplete="tel" className="field" value={ship.phone} onChange={set("phone")} placeholder="03XX XXXXXXX" {...aria("phone")} /><Err k="phone" /></div>
                  <div><label htmlFor="email" className="label">Email (optional)</label><input id="email" type="email" autoComplete="email" className="field" value={ship.email} onChange={set("email")} placeholder="you@example.com" {...aria("email")} /><Err k="email" /></div>
                  <div className="sm:col-span-2"><label htmlFor="address" className="label">Delivery address *</label><textarea id="address" rows={2} autoComplete="street-address" className="field" value={ship.address} onChange={set("address")} placeholder="House no., Street, Area" {...aria("address")} /><Err k="address" /></div>
                  <div>
                    <label htmlFor="city" className="label">City (Islamabad & Rawalpindi only) *</label>
                    <select id="city" className="field" value={ship.city} onChange={set("city")} {...aria("city")}>
                      {PRICING.cities.map((c) => <option key={c}>{c}</option>)}
                    </select><Err k="city" />
                  </div>
                  <div><label htmlFor="postalCode" className="label">Postal code (optional)</label><input id="postalCode" inputMode="numeric" autoComplete="postal-code" className="field" value={ship.postalCode} onChange={set("postalCode")} placeholder="e.g. 44000" /></div>
                </div>
                <label className="flex items-center gap-3 text-sm"><input type="checkbox" checked={save} onChange={(e) => setSave(e.target.checked)} className="size-4 accent-forest-800" />Save this address on this device for next time</label>
                <div className="flex justify-between gap-3 pt-2">
                  <Link href="/cart" className="btn btn-ghost text-forest-800"><ArrowLeft className="size-4" />Return to cart</Link>
                  <button type="submit" className="btn btn-primary">Continue to Payment</button>
                </div>
              </motion.form>
            )}

            {step === 1 && (
              <motion.div key="s1" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} className="card space-y-8 p-6 md:p-8">
                <fieldset>
                  <legend className="font-display text-3xl">Delivery Options</legend>
                  <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {(["standard", "express"] as const).map((m) => {
                      const L = PRICING.deliveryLabels[m];
                      const Icon = m === "standard" ? Truck : Zap;
                      return (
                        <label key={m} className={cn("flex cursor-pointer gap-4 rounded-2xl border p-4 transition-colors", delivery === m ? "border-forest-800 bg-sage-100" : "border-forest-900/10 hover:border-forest-700")}>
                          <input type="radio" name="delivery" value={m} checked={delivery === m} onChange={() => setDelivery(m)} className="sr-only" />
                          <Icon className="mt-0.5 size-5 text-forest-700" />
                          <span className="flex-1"><b className="block">{L.title}</b><span className="text-xs text-muted">{L.eta}</span></span>
                          <b>{rs(PRICING.delivery[m])}</b>
                        </label>
                      );
                    })}
                  </div>
                </fieldset>
                <fieldset>
                  <legend className="font-display text-3xl">Payment Method</legend>
                  <div className="mt-5 space-y-3">
                    <label className={cn("flex cursor-pointer gap-4 rounded-2xl border p-4", payment === "cod" ? "border-forest-800 bg-sage-100" : "border-forest-900/10 hover:border-forest-700")}>
                      <input type="radio" name="pay" checked={payment === "cod"} onChange={() => setPayment("cod")} className="sr-only" />
                      <Wallet className="mt-0.5 size-5 text-forest-700" />
                      <span><b className="block">Cash on Delivery (COD)</b><span className="text-xs text-muted">Pay in cash upon parcel delivery</span></span>
                    </label>
                    <label className={cn("flex cursor-pointer gap-4 rounded-2xl border p-4", payment === "wallet" ? "border-forest-800 bg-sage-100" : "border-forest-900/10 hover:border-forest-700")}>
                      <input type="radio" name="pay" checked={payment === "wallet"} onChange={() => setPayment("wallet")} className="sr-only" />
                      <Smartphone className="mt-0.5 size-5 text-forest-700" />
                      <span><b className="block">Easypaisa / JazzCash</b><span className="text-xs text-muted">After you place the order, our team contacts you on WhatsApp with wallet payment details. Your order is marked &ldquo;awaiting payment&rdquo; until payment is confirmed by our team.</span></span>
                    </label>
                    <div className="flex gap-4 rounded-2xl border border-dashed border-forest-900/15 p-4 opacity-60" aria-disabled="true">
                      <CreditCard className="mt-0.5 size-5" />
                      <span><b className="block">Credit / Debit Card — not available yet</b><span className="text-xs text-muted">No card payment gateway is connected to this store. Please choose COD or Easypaisa/JazzCash.</span></span>
                    </div>
                  </div>
                </fieldset>
                <div className="flex justify-between gap-3">
                  <button type="button" onClick={() => setStep(0)} className="btn btn-ghost text-forest-800"><ArrowLeft className="size-4" />Edit shipping details</button>
                  <button type="button" onClick={() => setStep(2)} className="btn btn-primary">Review order</button>
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div key="s2" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} className="card space-y-6 p-6 md:p-8">
                <h2 className="font-display text-3xl">Review & Place Order</h2>
                <dl className="grid grid-cols-1 gap-4 rounded-2xl bg-cream-100 p-5 text-sm sm:grid-cols-2">
                  <div><dt className="label">Deliver to</dt><dd><b>{ship.fullName}</b><br />{ship.address}, {ship.city}{ship.postalCode && ` (${ship.postalCode})`}<br />{ship.phone}{ship.email && <><br />{ship.email}</>}</dd></div>
                  <div><dt className="label">Delivery</dt><dd>{PRICING.deliveryLabels[delivery].title} · {PRICING.deliveryLabels[delivery].eta}</dd><dt className="label mt-4">Payment</dt><dd>{payment === "cod" ? "Cash on Delivery (COD)" : "Easypaisa / JazzCash (team will contact you)"}</dd></div>
                </dl>
                {failure && (
                  <div role="alert" className="space-y-3 rounded-2xl border border-destructive/30 bg-destructive/5 p-5">
                    <p className="flex items-center gap-2 font-bold text-destructive"><AlertTriangle className="size-5" />Order not placed</p>
                    <p className="text-sm">{failure} Your order has <b>not</b> been submitted and your cart is unchanged. Please try again, or send the order to us directly on WhatsApp.</p>
                    <div className="flex flex-wrap gap-3">
                      <button type="button" onClick={place} className="btn btn-primary py-2.5">Try again</button>
                      <a href={waLink(orderMessage(input))} target="_blank" rel="noopener noreferrer" className="btn btn-ghost py-2.5 text-forest-800"><MessageCircle className="size-4" />Send order on WhatsApp</a>
                    </div>
                  </div>
                )}
                <div className="flex flex-col-reverse justify-between gap-3 sm:flex-row">
                  <button type="button" onClick={() => setStep(1)} className="btn btn-ghost text-forest-800" disabled={placing}><ArrowLeft className="size-4" />Back</button>
                  <button type="button" onClick={place} disabled={placing} className="btn btn-primary min-w-[240px]">
                    {placing ? <><Loader2 className="size-4 animate-spin" />Placing order…</> : <><Lock className="size-4" />Place order · {rs(t.total)}</>}
                  </button>
                </div>
                <p className="text-xs text-muted">By placing this order you agree to pay {rs(t.total)} {payment === "cod" ? "in cash on delivery" : "via Easypaisa/JazzCash as instructed by our team"}. Need help? WhatsApp {BUSINESS.phoneLocal}.</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-28 lg:self-start" aria-label="Order summary">
          <div className="card p-6">
            <h2 className="font-display text-2xl">Order Summary</h2>
            <ul className="mt-5 max-h-72 space-y-3 overflow-y-auto pr-1" data-lenis-prevent>
              {lines.map((l) => (
                <li key={l.key} className="flex items-center gap-3">
                  <span className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-cream-100">
                    <Image src={l.image} alt="" fill sizes="56px" className="object-cover" />
                    <span className="absolute -right-1 -top-1 grid size-5 place-items-center rounded-full bg-forest-800 text-[10px] font-bold text-cream-50">{l.quantity}</span>
                  </span>
                  <span className="min-w-0 flex-1 text-sm"><b className="block truncate">{l.baseName}</b><span className="text-xs text-muted">{l.size}</span></span>
                  <span className="text-sm font-bold">{rs(l.price * l.quantity)}</span>
                </li>
              ))}
            </ul>
            <dl className="mt-5 space-y-2.5 border-t border-forest-900/10 pt-5 text-sm">
              <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd className="font-bold">{rs(t.subtotal)}</dd></div>
              <div className="flex justify-between"><dt className="text-muted">Delivery ({PRICING.deliveryLabels[delivery].title})</dt><dd className="font-bold">{rs(t.delivery)}</dd></div>
              {t.discount > 0 && <div className="flex justify-between text-forest-600"><dt>Discount ({coupon})</dt><dd className="font-bold">− {rs(t.discount)}</dd></div>}
              <div className="flex items-baseline justify-between border-t border-forest-900/10 pt-3"><dt className="font-bold">Total</dt><dd className="font-display text-3xl text-forest-800">{rs(t.total)}</dd></div>
            </dl>
            <div className="mt-5"><CouponForm compact /></div>
          </div>
        </aside>
      </div>
    </>
  );
}
