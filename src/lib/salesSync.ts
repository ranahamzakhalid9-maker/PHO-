"use client";
/**
 * Keeps the imported "Sales" sheet as the single order register.
 * Every website order is appended to records/sales in the sheet's own format
 * (one row per product, numeric Order ID / Customer Code continuing the sheet's sequence).
 * An order is added once the admin confirms it (status beyond "pending"; never if cancelled first).
 * Runs in the admin's browser (only admins may write records). Each order is marked
 * `salesSynced` so it is never added twice.
 */
import { collection, doc, getDoc, getDocs, writeBatch } from "firebase/firestore";
import { db } from "./firebase";
import type { OrderDoc } from "./types";

const STATUS_TO_SHEET: Record<string, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  processing: "Processing",
  dispatched: "Dispatched",
  delivered: "Delivered",
  cancelled: "Cancelled",
};
export const sheetStatus = (s: string) => STATUS_TO_SHEET[String(s).toLowerCase()] ?? s;
export const orderStatusFromSheet = (s: string) => {
  const k = s.trim().toLowerCase();
  return Object.keys(STATUS_TO_SHEET).find((x) => k.startsWith(x)) ?? null;
};

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const n = (s: unknown) => Number(String(s ?? "").replace(/[^0-9.\-]/g, "")) || 0;
const r2 = (x: number) => String(Math.round(x * 100) / 100);
/** "5 kg" → 5, "250 gm" → 0.25, "1 kg" → 1 */
export function kgOf(size: string) {
  const m = String(size).toLowerCase().match(/(\d+(?:\.\d+)?)\s*(kg|kilo|gm|g|grams?|l|litre|liter|ml)\b/);
  if (!m) return 0;
  const v = Number(m[1]);
  return /^(gm|g|gram|grams|ml)$/.test(m[2]) ? v / 1000 : v;
}
/** 0306 5568146 → 923065568146 (the sheet's format) */
export const sheetPhone = (p: string) => {
  const d = String(p).replace(/\D/g, "");
  return d.startsWith("0") ? `92${d.slice(1)}` : d;
};

/** Only confirmed (or later) orders belong in the Sales sheet. */
export const readyForSales = (status: unknown) => !["pending", "cancelled", ""].includes(String(status ?? "").toLowerCase());

export type SyncResult = { added: number; orders: string[] };

let running = false;

export async function syncWebOrdersToSales(): Promise<SyncResult | null> {
  if (running) return null;
  running = true;
  try {
    const meta = await getDoc(doc(db(), "records", "sales"));
    if (!meta.exists()) return null; // Sales sheet not imported yet
    const columns = meta.data().columns as string[];
    const col = (re: RegExp) => columns.findIndex((c) => re.test(c));
    const C = {
      id: col(/^order id/i), code: col(/customer code/i), date: col(/^date/i), name: col(/customer name/i), phone: col(/phone/i),
      addr: col(/address/i), product: col(/^product/i), qty: col(/quan/i), ppk: col(/price per/i), value: col(/sales value/i),
      delivery: col(/delivery charges/i), status: col(/delivery status/i), month: col(/^month/i),
    };

    const orders = (await getDocs(collection(db(), "orders"))).docs
      .map((d) => ({ ...(d.data() as OrderDoc & { salesSynced?: boolean }), _id: d.id }))
      .filter((o) => !o.salesSynced && readyForSales(o.status) && Array.isArray(o.items) && o.items.length)
      .sort((a, b) => String(a.createdAt).localeCompare(String(b.createdAt)));
    if (!orders.length) return { added: 0, orders: [] };

    const rowsSnap = await getDocs(collection(db(), "records", "sales", "rows"));
    const rows = rowsSnap.docs.map((d) => d.data() as { i: number; v: string[] });
    let nextI = rows.reduce((m, r) => Math.max(m, r.i), -1) + 1;
    let nextId = rows.reduce((m, r) => Math.max(m, n(r.v[C.id])), 1000000) + 1;
    let nextCode = rows.reduce((m, r) => Math.max(m, n(r.v[C.code])), 3000000) + 1;
    const codeByPhone = new Map<string, string>();
    rows.forEach((r) => { const p = sheetPhone(r.v[C.phone] ?? ""); if (p && r.v[C.code]) codeByPhone.set(p, r.v[C.code]); });

    const batch = writeBatch(db());
    const added: string[] = [];
    for (const o of orders) {
      const d = new Date(o.createdAt || Date.now());
      const phone = sheetPhone(o.customer?.phone ?? "");
      let code = codeByPhone.get(phone);
      if (!code) { code = String(nextCode++); if (phone) codeByPhone.set(phone, code); }
      const orderNo = String(nextId++);
      const base = () => {
        const v = Array(columns.length).fill("") as string[];
        const set = (k: number, x: string) => { if (k >= 0) v[k] = x; };
        set(C.id, orderNo); set(C.code, code!); set(C.date, `${d.getMonth() + 1}/${d.getDate()}/${d.getFullYear()}`);
        set(C.name, o.customer?.fullName ?? ""); set(C.phone, phone);
        set(C.addr, [o.customer?.address, o.customer?.city].filter(Boolean).join(", "));
        set(C.status, sheetStatus(String(o.status))); set(C.month, `${MONTHS[d.getMonth()]}-${String(d.getFullYear()).slice(2)}`);
        return { v, set };
      };
      o.items.forEach((it, k) => {
        const { v, set } = base();
        const unitKg = kgOf(it.netWeight || it.name);
        const productName = String(it.name).replace(/\s*\([^)]*\)\s*$/, "");
        set(C.product, productName);
        set(C.qty, unitKg ? r2(unitKg * it.quantity) : String(it.quantity));
        set(C.ppk, unitKg ? r2(it.price / unitKg) : String(it.price));
        set(C.value, r2(it.price * it.quantity));
        set(C.delivery, k === 0 ? String(o.deliveryPrice ?? 0) : "0");
        batch.set(doc(collection(db(), "records", "sales", "rows")), { i: nextI++, v, ref: o._id });
      });
      if (o.discountAmount > 0) {
        const { v, set } = base();
        set(C.product, `Discount${o.couponCode ? ` (${o.couponCode})` : ""}`);
        set(C.value, r2(-o.discountAmount));
        set(C.delivery, "0");
        batch.set(doc(collection(db(), "records", "sales", "rows")), { i: nextI++, v, ref: o._id });
      }
      batch.update(doc(db(), "orders", o._id), { salesSynced: true, salesOrderId: orderNo, customerCode: code });
      added.push(`${o.orderId} → ${orderNo}`);
    }
    await batch.commit();
    return { added: added.length, orders: added };
  } finally {
    running = false;
  }
}

/** When Delivery Status changes on a website order's rows, update the order so the customer's tracking page follows. */
export async function pushStatusToOrder(orderDocId: string, sheetValue: string) {
  const s = orderStatusFromSheet(sheetValue);
  if (!s) return;
  const { setOrderStatus } = await import("./orders");
  await setOrderStatus(orderDocId, s);
}

/** Keep the sheet's Delivery Status in step when an order's status changes elsewhere. */
export async function setSalesStatusForOrder(orderDocId: string, status: string) {
  const meta = await getDoc(doc(db(), "records", "sales"));
  if (!meta.exists()) return;
  const k = (meta.data().columns as string[]).findIndex((c) => /delivery status/i.test(c));
  if (k < 0) return;
  const snap = await getDocs(collection(db(), "records", "sales", "rows"));
  const b = writeBatch(db());
  snap.docs.filter((d) => d.data().ref === orderDocId).forEach((d) => {
    const v = [...(d.data().v as string[])];
    v[k] = sheetStatus(status);
    b.update(d.ref, { v });
  });
  await b.commit();
}
