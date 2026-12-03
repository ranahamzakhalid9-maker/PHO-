"use client";
/* eslint-disable @next/next/no-img-element */
import { useEffect, useMemo, useRef, useState } from "react";
import { doc, updateDoc } from "firebase/firestore";
import { CheckCircle2, Clock, Loader2, MapPin, MessageCircle, Phone, Search, Truck, XCircle, PackageCheck, Wallet } from "lucide-react";
import { db } from "@/lib/firebase";
import { watchAllOrders, setOrderStatus, setPaymentStatus, paymentLabel } from "@/lib/orders";
import { setSalesStatusForOrder, sheetPhone } from "@/lib/salesSync";
import { BUSINESS } from "@/data/business";
import { cn, rs } from "@/lib/utils";
import type { OrderDoc } from "@/lib/types";

type Order = OrderDoc & { _id: string; salesSynced?: boolean; salesOrderId?: string; messages?: Record<string, string> };
type Filter = "today" | "new" | "active" | "all";

const TZ = "Asia/Karachi";
const dayKey = (d: Date) => d.toLocaleDateString("en-CA", { timeZone: TZ });
export const fmtTime = (iso?: string) =>
  iso ? new Date(iso).toLocaleString("en-PK", { timeZone: TZ, day: "numeric", month: "short", hour: "numeric", minute: "2-digit", hour12: true }) : "—";
function ago(iso?: string) {
  if (!iso) return "";
  const m = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  return h < 24 ? `${h} hr ago` : `${Math.round(h / 24)} day(s) ago`;
}

const STEPS = [
  { s: "pending", l: "New", I: Clock },
  { s: "confirmed", l: "Confirmed", I: CheckCircle2 },
  { s: "dispatched", l: "Dispatched", I: Truck },
  { s: "delivered", l: "Delivered", I: PackageCheck },
] as const;
const STATUS_STYLE: Record<string, string> = {
  pending: "bg-gold-300/70 text-forest-950",
  confirmed: "bg-sage-200 text-forest-900",
  processing: "bg-sage-200 text-forest-900",
  dispatched: "bg-forest-700 text-cream-50",
  delivered: "bg-forest-900 text-gold-300",
  cancelled: "bg-red-100 text-red-800",
};
const LABEL: Record<string, string> = { pending: "New, not confirmed", confirmed: "Confirmed", processing: "Processing", dispatched: "Dispatched", delivered: "Delivered", cancelled: "Cancelled" };

/** Ready-made WhatsApp message to the customer for each step. The admin presses Send in WhatsApp. */
function customerMessage(o: Order, status: string) {
  const name = o.customer?.fullName?.split(" ")[0] || "";
  const items = o.items.map((it) => `• ${it.name} × ${it.quantity}`).join("\n");
  const track = typeof window !== "undefined" ? `${window.location.origin}/order/${encodeURIComponent(o.orderId)}` : "";
  const head = `Assalam-o-Alaikum ${name}!`;
  const foot = `\n\nTrack your order: ${track}\nPure Harvest Organic · ${BUSINESS.phoneDisplay}`;
  switch (status) {
    case "confirmed":
      return `${head}\n\nYour Pure Harvest order *${o.orderId}* is *confirmed* ✅\n\n${items}\n\nTotal: *${rs(o.total)}* (${paymentLabel(o.paymentMethod)})\nDelivery to: ${o.customer?.address}, ${o.customer?.city}\n\nWe will let you know when it leaves for delivery.${foot}`;
    case "dispatched":
      return `${head}\n\nGood news: your order *${o.orderId}* is *on the way* 🚚\nPlease keep ${rs(o.total)} ready${o.paymentMethod === "cod" ? " (Cash on Delivery)" : ""}.${foot}`;
    case "delivered":
      return `${head}\n\nYour order *${o.orderId}* has been *delivered* 📦\nJazakAllah for choosing Pure Harvest Organic. We would love to hear how you like it!${foot}`;
    case "cancelled":
      return `${head}\n\nYour order *${o.orderId}* has been *cancelled*. If this is a mistake or you have any question, please reply here or call ${BUSINESS.phoneDisplay}.`;
    default:
      return `${head}\n\nWe have received your order *${o.orderId}*.${foot}`;
  }
}
const waTo = (phone: string, text: string) => `https://api.whatsapp.com/send?phone=${sheetPhone(phone)}&text=${encodeURIComponent(text)}`;

/** Short beep when a new order arrives while the admin is open. */
function beep() {
  try {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new Ctx();
    [0, 0.18].forEach((t) => {
      const o = ctx.createOscillator(); const g = ctx.createGain();
      o.frequency.value = 880; g.gain.setValueAtTime(0.15, ctx.currentTime + t); g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + t + 0.15);
      o.connect(g).connect(ctx.destination); o.start(ctx.currentTime + t); o.stop(ctx.currentTime + t + 0.16);
    });
  } catch { /* sound is optional */ }
}

export function useOrders() {
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => watchAllOrders((o) => setOrders(o as Order[]), (e) => setError(e.message)), []);
  return { orders, error };
}

export function OrdersBoard() {
  const { orders, error } = useOrders();
  const [filter, setFilter] = useState<Filter>("today");
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ id: string; status: string } | null>(null);
  const seen = useRef<Set<string> | null>(null);
  const [, tick] = useState(0);

  // refresh the "x min ago" labels
  useEffect(() => { const t = setInterval(() => tick((n) => n + 1), 60000); return () => clearInterval(t); }, []);

  // beep for orders that arrive while this screen is open
  useEffect(() => {
    if (!orders) return;
    const ids = new Set(orders.map((o) => o._id));
    if (seen.current && orders.some((o) => !seen.current!.has(o._id) && o.status === "pending")) beep();
    seen.current = ids;
  }, [orders]);

  const today = dayKey(new Date());
  const counts = useMemo(() => {
    const list = orders ?? [];
    return {
      today: list.filter((o) => o.createdAt && dayKey(new Date(o.createdAt)) === today).length,
      new: list.filter((o) => o.status === "pending").length,
      active: list.filter((o) => ["confirmed", "processing", "dispatched"].includes(String(o.status))).length,
      all: list.length,
    };
  }, [orders, today]);

  const shown = useMemo(() => {
    let list = orders ?? [];
    if (filter === "today") list = list.filter((o) => o.createdAt && dayKey(new Date(o.createdAt)) === today);
    if (filter === "new") list = list.filter((o) => o.status === "pending");
    if (filter === "active") list = list.filter((o) => ["confirmed", "processing", "dispatched"].includes(String(o.status)));
    const s = q.trim().toLowerCase();
    if (s) list = list.filter((o) => [o.orderId, o.customer?.fullName, o.customer?.phone, o.customer?.city, o.salesOrderId].join(" ").toLowerCase().includes(s));
    return list;
  }, [orders, filter, q, today]);

  async function move(o: Order, status: string) {
    if (status === "cancelled" && !confirm(`Cancel order ${o.orderId}?`)) return;
    setBusy(o._id);
    try {
      await setOrderStatus(o._id, status);
      if (o.salesSynced) await setSalesStatusForOrder(o._id, status); // keep the Sales sheet in step
      setMsg({ id: o._id, status });
    } catch (e) {
      alert(`Could not update: ${(e as Error).message}`);
    } finally {
      setBusy(null);
    }
  }
  async function noteMessaged(o: Order, status: string) {
    try { await updateDoc(doc(db(), "orders", o._id), { [`messages.${status}`]: new Date().toISOString() }); } catch { /* not critical */ }
  }

  const tabs: { k: Filter; l: string }[] = [
    { k: "today", l: "Today" },
    { k: "new", l: "Waiting to confirm" },
    { k: "active", l: "Confirmed / on the way" },
    { k: "all", l: "All website orders" },
  ];

  return (
    <div className="space-y-5">
      {error && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-800">{error}</p>}
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0 sm:pb-0">
        {tabs.map((t) => (
          <button key={t.k} type="button" onClick={() => setFilter(t.k)} className={cn("shrink-0 whitespace-nowrap rounded-full px-4 py-2 text-sm font-bold", filter === t.k ? "bg-forest-900 text-cream-50" : "bg-white text-forest-800")}>
            {t.l} <span className={cn("ml-1 rounded-full px-2 py-0.5 text-xs", t.k === "new" && counts.new ? "bg-gold-400 text-forest-950" : "bg-black/10")}>{counts[t.k]}</span>
          </button>
        ))}
        </div>
        <label className="relative w-full sm:ml-auto sm:w-64">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, phone, order…" className="field !pl-9" aria-label="Search orders" />
        </label>
      </div>
      <p className="text-xs text-muted">Confirming an order adds it to the Sales sheet. Every step updates the customer&apos;s tracking page straight away.</p>

      {!orders ? <Loader2 className="mx-auto size-6 animate-spin" /> : shown.length === 0 ? (
        <p className="card p-8 text-center text-sm text-muted">{filter === "today" ? "No website orders today yet." : "Nothing here."}</p>
      ) : (
        <div className="grid gap-4 xl:grid-cols-2">
          {shown.map((o) => {
            const st = String(o.status);
            const stepI = STEPS.findIndex((x) => x.s === (st === "processing" ? "confirmed" : st));
            const hist = Object.fromEntries((o.statusHistory ?? []).map((h) => [h.status, h.at]));
            const next = st === "pending" ? "confirmed" : st === "confirmed" || st === "processing" ? "dispatched" : st === "dispatched" ? "delivered" : null;
            const nextLabel = next === "confirmed" ? "Confirm order" : next === "dispatched" ? "Mark dispatched" : next === "delivered" ? "Mark delivered" : "";
            const showMsg = msg?.id === o._id ? msg.status : st !== "pending" ? st : null;
            return (
              <article key={o._id} className={cn("card space-y-4 p-5", st === "pending" && "ring-2 ring-gold-400")}>
                <header className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="font-mono text-sm font-bold">{o.orderId}{o.salesOrderId && <span className="ml-2 text-xs font-normal text-muted">Sales #{o.salesOrderId}</span>}</p>
                    <p className="mt-0.5 flex items-center gap-1.5 text-sm text-forest-800"><Clock className="size-3.5" /><b>{fmtTime(o.createdAt)}</b><span className="text-muted">· {ago(o.createdAt)}</span></p>
                  </div>
                  <span className={cn("rounded-full px-3 py-1 text-xs font-bold", STATUS_STYLE[st] ?? "bg-black/10")}>{LABEL[st] ?? st}</span>
                </header>

                <div className="grid gap-1 text-sm">
                  <p className="font-bold">{o.customer?.fullName}</p>
                  <p className="flex items-center gap-1.5"><Phone className="size-3.5 text-muted" /><a href={`tel:${o.customer?.phone}`} className="underline">{o.customer?.phone}</a></p>
                  <p className="flex items-start gap-1.5"><MapPin className="mt-0.5 size-3.5 shrink-0 text-muted" />{o.customer?.address}, {o.customer?.city}</p>
                </div>

                <ul className="divide-y divide-forest-900/5 rounded-xl bg-cream-100 px-3 text-sm">
                  {o.items.map((it, k) => (
                    <li key={k} className="flex items-center gap-3 py-2">
                      {it.image && <img src={it.image} alt="" className="size-9 rounded-md object-cover" />}
                      <span className="flex-1">{it.name} × {it.quantity}</span>
                      <b>{rs(it.price * it.quantity)}</b>
                    </li>
                  ))}
                </ul>
                <div className="flex flex-wrap justify-between gap-2 text-sm">
                  <span className="text-muted">Delivery {rs(o.deliveryPrice)}{o.discountAmount > 0 && ` · Discount −${rs(o.discountAmount)}${o.couponCode ? ` (${o.couponCode})` : ""}`}</span>
                  <span>Total <b className="text-base">{rs(o.total)}</b></span>
                </div>
                <p className="flex flex-wrap items-center gap-2 text-xs">
                  <Wallet className="size-3.5" />{paymentLabel(o.paymentMethod)} ·
                  <b>{o.paymentStatus === "paid" ? "Paid" : o.paymentStatus === "awaiting_wallet_payment" ? "Waiting for wallet payment" : "Not paid yet"}</b>
                  {o.paymentStatus !== "paid" && st !== "cancelled" && (
                    <button type="button" className="rounded-full border px-2 py-0.5 font-bold" onClick={() => confirm("Mark this order as paid?") && setPaymentStatus(o._id, "paid")}>Mark paid</button>
                  )}
                </p>

                {/* progress with times */}
                {st !== "cancelled" ? (
                  <ol className="grid grid-cols-4 gap-1 text-center text-[11px]">
                    {STEPS.map((x, k) => (
                      <li key={x.s} className={cn("rounded-lg p-1.5", k <= stepI ? "bg-forest-900 text-cream-50" : "bg-black/5 text-muted")}>
                        <x.I className="mx-auto size-4" />
                        <span className="block font-bold">{x.l}</span>
                        <span className="block opacity-80">{hist[x.s] ? fmtTime(hist[x.s]).replace(/^\d+ \w+,? /, "") : "—"}</span>
                      </li>
                    ))}
                  </ol>
                ) : <p className="text-xs text-red-800">Cancelled {hist.cancelled ? `at ${fmtTime(hist.cancelled)}` : ""}</p>}

                <div className="flex flex-wrap gap-2">
                  {next && (
                    <button type="button" disabled={busy === o._id} onClick={() => move(o, next)} className="btn btn-primary !py-2 text-sm">
                      {busy === o._id ? <Loader2 className="size-4 animate-spin" /> : <CheckCircle2 className="size-4" />}{nextLabel}
                    </button>
                  )}
                  {st !== "cancelled" && st !== "delivered" && (
                    <button type="button" disabled={busy === o._id} onClick={() => move(o, "cancelled")} className="btn !py-2 text-sm text-red-700"><XCircle className="size-4" />Cancel</button>
                  )}
                  {showMsg && o.customer?.phone && (
                    <a
                      href={waTo(o.customer.phone, customerMessage(o, showMsg))}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => noteMessaged(o, showMsg)}
                      className={cn("btn !py-2 text-sm", o.messages?.[showMsg] ? "bg-white text-forest-800" : "bg-[#25D366] text-white")}
                    >
                      <MessageCircle className="size-4" />
                      {o.messages?.[showMsg] ? `Message sent for "${LABEL[showMsg]}" · send again` : `Send "${LABEL[showMsg]}" message on WhatsApp`}
                    </a>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
