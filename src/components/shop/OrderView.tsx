"use client";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { motion } from "motion/react";
import { CheckCircle2, Clock, Loader2, MessageCircle, Package, PackageCheck, Truck, XCircle, Smartphone } from "lucide-react";
import { cn, rs } from "@/lib/utils";
import { orderMessage, waLink } from "@/lib/whatsapp";
import { PRICING } from "@/data/business";
import type { CartLine, OrderDoc } from "@/lib/types";

const FLOW = [
  { k: "pending", l: "Order received", I: Clock },
  { k: "confirmed", l: "Confirmed", I: CheckCircle2 },
  { k: "processing", l: "Packing your harvest", I: Package },
  { k: "dispatched", l: "Out for delivery", I: Truck },
  { k: "delivered", l: "Delivered", I: PackageCheck },
];

function stepOf(status: string) {
  const s = status.toLowerCase();
  const i = FLOW.findIndex((f) => s.includes(f.k));
  return i < 0 ? 0 : i;
}

export function OrderView({ id }: { id: string }) {
  const params = useSearchParams();
  const isNew = params.get("new") === "1";
  const [order, setOrder] = useState<(OrderDoc & { _id: string }) | null | undefined>(undefined);
  const [err, setErr] = useState<string | null>(null);
  // let Barkat Uncle celebrate, but only once a real order has actually loaded
  // (once per order: the order doc is watched live, so later status updates must not re-trigger it)
  const celebrated = useRef<string | null>(null);
  useEffect(() => {
    if (!isNew || !order || celebrated.current === order._id) return;
    celebrated.current = order._id;
    window.dispatchEvent(new CustomEvent("ph:order-placed", { detail: { id: order._id, orderId: order.orderId, total: order.total } }));
  }, [isNew, order]);

  useEffect(() => {
    let unsub = () => {};
    (async () => {
      const { watchOrder } = await import("@/lib/orders");
      unsub = watchOrder(
        id,
        (o) => setOrder(o),
        (e) => {
          setErr(e.message);
          setOrder(null);
        },
      );
    })();
    return () => unsub();
  }, [id]);

  if (order === undefined)
    return <div className="container-x grid min-h-[60vh] place-items-center pt-32"><Loader2 className="size-8 animate-spin text-forest-700" /></div>;

  if (!order)
    return (
      <div className="container-x mx-auto max-w-xl pb-24 pt-40 text-center">
        <XCircle className="mx-auto size-14 text-muted" />
        <h1 className="mt-6 font-display text-4xl">We couldn&apos;t find that order</h1>
        <p className="mt-3 text-muted">Check the order ID (e.g. PHO-2026-XXXXXXXX) and try again. Orders placed before the new website, or by WhatsApp, can be tracked by messaging our team.</p>
        {err && <p className="mt-2 text-xs text-muted">({err.includes("permission") ? "This order isn't available for online tracking." : "Connection problem — please retry."})</p>}
        <div className="mt-8 flex justify-center gap-3">
          <Link href="/track" className="btn btn-primary">Try another ID</Link>
          <a href={waLink(`Assalam-o-Alaikum, I want to check the status of my order ${id}.`)} target="_blank" rel="noopener noreferrer" className="btn btn-ghost text-forest-800"><MessageCircle className="size-4" />Ask on WhatsApp</a>
        </div>
      </div>
    );

  const cancelled = String(order.status).toLowerCase().includes("cancel");
  const current = stepOf(String(order.status));
  const lines: CartLine[] = order.items.map((it) => ({ key: it.productId, productId: it.productId, slug: "", name: it.name, baseName: it.name, size: it.netWeight, price: it.price, originalPrice: it.price, image: it.image, category: "", quantity: it.quantity }));
  const waText = orderMessage({ orderId: order.orderId, shippingInfo: order.customer, cartItems: lines, subtotal: order.subtotal, deliveryMethod: order.deliveryMethod, deliveryPrice: order.deliveryPrice, discountAmount: order.discountAmount, total: order.total, paymentMethod: order.paymentMethod });

  return (
    <div className="container-x pb-24 pt-32 md:pt-40">
      {isNew && (
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }} className="relative mb-10 overflow-hidden rounded-[36px] bg-forest-900 p-8 text-cream-50 md:p-12">
          <div className="pointer-events-none absolute -right-20 -top-20 size-72 rounded-full bg-gold-400/20 blur-3xl" />
          <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.3, type: "spring" }} className="grid size-16 place-items-center rounded-full bg-gold-400 text-forest-950"><CheckCircle2 className="size-8" /></motion.span>
          <h1 className="mt-6 font-display text-4xl md:text-6xl">Order placed — thank you!</h1>
          <p className="mt-3 max-w-xl text-cream-50/75">Your order <b className="text-gold-300">{order.orderId}</b> has been received by our team. We&apos;ll confirm your delivery schedule on {order.customer.phone}. Keep your order ID to track it anytime.</p>
          {order.paymentMethod === "wallet" && (
            <p className="mt-5 flex max-w-xl gap-3 rounded-2xl bg-white/10 p-4 text-sm"><Smartphone className="size-5 shrink-0 text-gold-300" />Payment pending: our team will contact you on WhatsApp with Easypaisa/JazzCash details. Your order ships after payment is confirmed.</p>
          )}
          <a href={waLink(waText)} target="_blank" rel="noopener noreferrer" className="btn btn-gold mt-7"><MessageCircle className="size-4" />Optional: send order details on WhatsApp</a>
        </motion.div>
      )}

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_380px]">
        <div className="card p-6 md:p-8">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="label">Order</p>
              {!isNew ? <h1 className="font-display text-3xl md:text-4xl">{order.orderId}</h1> : <h2 className="font-display text-3xl md:text-4xl">{order.orderId}</h2>}
              <p className="mt-1 text-sm text-muted">Placed {new Date(order.createdAt).toLocaleString("en-PK", { dateStyle: "medium", timeStyle: "short" })}</p>
            </div>
            <span className={cn("rounded-full px-3 py-1.5 text-xs font-bold capitalize", cancelled ? "bg-destructive/10 text-destructive" : "bg-sage-100 text-forest-700")}>{String(order.status)}</span>
          </div>

          {!cancelled && (
            <ol className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-5 sm:gap-2" aria-label="Order progress">
              {FLOW.map((f, i) => {
                const done = i <= current;
                return (
                  <li key={f.k} className="relative flex items-center gap-3 sm:flex-col sm:text-center">
                    {i > 0 && <span className="absolute left-[-50%] top-6 hidden h-0.5 w-full sm:block" aria-hidden><span className={cn("block h-full transition-all duration-700", done ? "bg-forest-700" : "bg-forest-900/10")} /></span>}
                    <span className={cn("relative z-10 grid size-12 place-items-center rounded-full border-2 transition-colors", done ? "border-forest-700 bg-forest-700 text-cream-50" : "border-forest-900/15 bg-white text-muted", i === current && "ring-4 ring-gold-300/60")}>
                      <f.I className="size-5" />
                    </span>
                    <span className={cn("text-xs font-bold", done ? "text-forest-900" : "text-muted")}>{f.l}</span>
                  </li>
                );
              })}
            </ol>
          )}
          <p className="mt-6 text-xs text-muted">This page updates live as our team updates your order.</p>

          <ul className="mt-8 divide-y divide-forest-900/10 border-t border-forest-900/10">
            {order.items.map((it, k) => (
              <li key={k} className="flex items-center gap-4 py-4">
                <span className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-cream-100">{it.image && <Image src={it.image} alt="" fill sizes="64px" className="object-cover" />}</span>
                <span className="flex-1 text-sm"><b className="block">{it.name}</b><span className="text-muted">{it.quantity} × {rs(it.price)}</span></span>
                <b className="text-sm">{rs(it.price * it.quantity)}</b>
              </li>
            ))}
          </ul>
        </div>

        <aside className="space-y-4">
          <div className="card p-6 text-sm">
            <h2 className="font-display text-2xl">Summary</h2>
            <dl className="mt-4 space-y-2.5">
              <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd className="font-bold">{rs(order.subtotal)}</dd></div>
              <div className="flex justify-between"><dt className="text-muted">Delivery ({PRICING.deliveryLabels[order.deliveryMethod]?.title ?? order.deliveryMethod})</dt><dd className="font-bold">{rs(order.deliveryPrice)}</dd></div>
              {order.discountAmount > 0 && <div className="flex justify-between text-forest-600"><dt>Discount{order.couponCode ? ` (${order.couponCode})` : ""}</dt><dd className="font-bold">− {rs(order.discountAmount)}</dd></div>}
              <div className="flex items-baseline justify-between border-t border-forest-900/10 pt-3"><dt className="font-bold">Total</dt><dd className="font-display text-3xl text-forest-800">{rs(order.total)}</dd></div>
            </dl>
            <p className="mt-4 rounded-xl bg-cream-100 p-3 text-xs">
              Payment: <b>{order.paymentMethod === "cod" ? "Cash on Delivery" : order.paymentMethod === "wallet" ? "Easypaisa / JazzCash" : order.paymentMethod}</b>
              {order.paymentStatus && <> · <span className="capitalize">{order.paymentStatus.replaceAll("_", " ")}</span></>}
            </p>
          </div>
          <div className="card p-6 text-sm">
            <h2 className="label">Delivering to</h2>
            <p><b>{order.customer.fullName}</b><br />{order.customer.address}, {order.customer.city}</p>
          </div>
          <Link href="/shop" className="btn btn-primary w-full">Continue Shopping</Link>
        </aside>
      </div>
    </div>
  );
}
