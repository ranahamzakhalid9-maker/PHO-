"use client";
import {
  doc,
  setDoc,
  getDoc,
  collection,
  query,
  where,
  orderBy,
  onSnapshot,
  updateDoc,
  serverTimestamp,
  arrayUnion,
  type Unsubscribe,
} from "firebase/firestore";
import { db } from "./firebase";
import { orderDocId } from "./utils";
import { PRICING } from "@/data/business";
import { paymentLabel } from "./whatsapp";
import type { CartLine, DeliveryMethod, OrderDoc, PaymentMethod, ShippingInfo } from "./types";

export interface PlaceOrderInput {
  orderId: string;
  shippingInfo: ShippingInfo;
  cartItems: CartLine[];
  subtotal: number;
  deliveryMethod: DeliveryMethod;
  deliveryPrice: number;
  discountAmount: number;
  couponCode: string | null;
  total: number;
  paymentMethod: PaymentMethod;
  userId: string | null;
}

/** Same n8n endpoints the legacy storefront dispatches to (production webhooks). */
const N8N_PROD = [
  "https://workflowaa.app.n8n.cloud/webhook/pure-harvest/order",
  "https://workflowaa.app.n8n.cloud/webhook/pure-harvest-order",
];
const N8N_TEST = [
  "https://workflowaa.app.n8n.cloud/webhook-test/pure-harvest/order",
  "https://workflowaa.app.n8n.cloud/webhook-test/pure-harvest-order",
];

function n8nTargets() {
  const custom = process.env.NEXT_PUBLIC_N8N_WEBHOOKS;
  if (custom) return custom.split(",").map((s) => s.trim()).filter(Boolean);
  return process.env.NEXT_PUBLIC_N8N_INCLUDE_TEST === "true" ? [...N8N_PROD, ...N8N_TEST] : N8N_PROD;
}

export function buildFirestoreOrder(o: PlaceOrderInput): OrderDoc & Record<string, unknown> {
  const now = new Date().toISOString();
  return {
    // ---- legacy schema (identical keys; consumed by the CRM) ----
    orderId: o.orderId,
    source: "pure-harvest-storefront",
    storeName: "Pure Harvest Organic (Customer Store)",
    status: "pending",
    customer: {
      fullName: o.shippingInfo.fullName,
      phone: o.shippingInfo.phone,
      email: o.shippingInfo.email || "",
      address: o.shippingInfo.address,
      city: o.shippingInfo.city,
      state: o.shippingInfo.state || "",
      postalCode: o.shippingInfo.postalCode || "",
    },
    items: o.cartItems.map((l) => ({
      productId: l.productId,
      name: l.name,
      price: l.price,
      quantity: l.quantity,
      netWeight: l.size,
      image: l.image,
    })),
    subtotal: o.subtotal,
    deliveryMethod: o.deliveryMethod,
    deliveryPrice: o.deliveryPrice,
    discountAmount: o.discountAmount,
    total: o.total,
    paymentMethod: o.paymentMethod,
    createdAt: now,
    updatedAt: now,
    timestamp: serverTimestamp(),
    // ---- additive fields (ignored by older consumers) ----
    couponCode: o.couponCode,
    userId: o.userId,
    paymentStatus: o.paymentMethod === "wallet" ? "awaiting_wallet_payment" : "unpaid",
    publicTracking: true,
    statusHistory: [{ status: "pending", at: now }],
  };
}

/** Legacy n8n payload: same aliased keys the existing workflow parses. */
export function buildN8nPayload(o: PlaceOrderInput) {
  const totalQty = o.cartItems.reduce((a, l) => a + l.quantity, 0);
  const pm = o.paymentMethod === "cod" ? "Cash on Delivery (COD)" : o.paymentMethod === "card" ? "Debit / Credit Card" : "JazzCash / EasyPaisa Wallet";
  const itemsText = o.cartItems.map((l, i) => `${i + 1}. ${l.name} (${l.size}) x ${l.quantity} = Rs. ${l.price * l.quantity}`).join(" | ");
  const now = new Date();
  const parts = (o.shippingInfo.fullName || "Valued Customer").trim().split(" ");
  const first = parts[0] || "Valued";
  const last = parts.slice(1).join(" ") || "Customer";
  const s = o.shippingInfo;
  const email = s.email || "order@pureharvest.pk";
  const method = PRICING.deliveryLabels[o.deliveryMethod].legacy;
  const items = o.cartItems.map((l) => {
    const t = l.price * l.quantity;
    return {
      id: l.productId, product_id: l.productId, productId: l.productId, sku: l.productId,
      name: l.name, title: l.name, product_name: l.name, productName: l.name, product: l.name,
      price: l.price, unit_price: l.price, unitPrice: l.price,
      quantity: l.quantity, qty: l.quantity,
      total: t, total_price: t, itemTotal: t, subtotal: t, amount: t,
      net_weight: l.size, netWeight: l.size, weight: l.size, image: l.image,
    };
  });
  const y = {
    order_id: o.orderId, orderId: o.orderId, id: o.orderId, order_number: o.orderId, orderNumber: o.orderId,
    date: now.toLocaleDateString("en-GB"), time: now.toLocaleTimeString("en-PK", { timeZone: "Asia/Karachi" }),
    created_at: now.toISOString(), createdAt: now.toISOString(), timestamp: now.getTime(),
    name: s.fullName, customer_name: s.fullName, customerName: s.fullName, fullName: s.fullName, full_name: s.fullName,
    firstName: first, first_name: first, lastName: last, last_name: last,
    phone: s.phone, customer_phone: s.phone, customerPhone: s.phone, mobile: s.phone, contact: s.phone,
    email, customer_email: email, customerEmail: email,
    address: s.address, customer_address: s.address, customerAddress: s.address, shipping_address: s.address,
    shippingAddress: s.address, street: s.address, street_address: s.address, delivery_address: s.address, deliveryAddress: s.address,
    city: s.city, customer_city: s.city, customerCity: s.city, shipping_city: s.city, shippingCity: s.city,
    state: s.state, customer_state: s.state, province: s.state,
    postal_code: s.postalCode, postalCode: s.postalCode, zip: s.postalCode, zip_code: s.postalCode,
    country: "Pakistan",
    notes: "Please pack carefully. Pure & fresh harvest.", customer_notes: "Please pack carefully. Pure & fresh harvest.",
    items, order_items: items, orderItems: items, line_items: items, lineItems: items, products: items,
    cart_items: items, cartItems: items, cart: items,
    items_text: itemsText, itemsText, items_summary: itemsText, itemsSummary: itemsText, rawItemsFormatted: itemsText, products_list: itemsText,
    total_items: totalQty, totalItems: totalQty, items_count: totalQty, itemsCount: totalQty, quantity: totalQty, total_quantity: totalQty,
    subtotal: o.subtotal, sub_total: o.subtotal, subTotal: o.subtotal,
    delivery_charges: o.deliveryPrice, deliveryCharges: o.deliveryPrice, delivery_price: o.deliveryPrice, deliveryPrice: o.deliveryPrice,
    shipping_fee: o.deliveryPrice, shipping_amount: o.deliveryPrice, shipping_cost: o.deliveryPrice, shippingCost: o.deliveryPrice,
    delivery_method: method, deliveryMethod: method,
    discount: o.discountAmount, discount_amount: o.discountAmount, discountAmount: o.discountAmount,
    total: o.total, total_amount: o.total, totalAmount: o.total, amount: o.total, grand_total: o.total, grandTotal: o.total, order_total: o.total,
    currency: "PKR",
    payment_method: pm, paymentMethod: pm, payment_type: pm,
    payment_status: "Pending", status: "Pending", order_status: "Pending",
    customer: {
      fullName: s.fullName, full_name: s.fullName, name: s.fullName, firstName: first, lastName: last,
      phone: s.phone, email, address: s.address, city: s.city, state: s.state,
      postalCode: s.postalCode, postal_code: s.postalCode, country: "Pakistan",
    },
    shipping: { fullName: s.fullName, phone: s.phone, address: s.address, city: s.city, state: s.state, postalCode: s.postalCode, method, cost: o.deliveryPrice },
  };
  return { ...y, body: y, data: y, payload: y };
}

/** Fire-and-forget notification; failures never block or fake an order. */
export async function dispatchN8n(o: PlaceOrderInput) {
  if (process.env.NEXT_PUBLIC_DISABLE_N8N === "true") return;
  const body = JSON.stringify(buildN8nPayload(o));
  await Promise.allSettled(
    n8nTargets().map((url) =>
      fetch(url, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain" }, body, keepalive: true }),
    ),
  );
}

/**
 * Writes the order to Firestore. Resolves ONLY when the write is acknowledged by the server —
 * the UI never shows a confirmation unless this succeeds.
 */
export async function placeOrder(o: PlaceOrderInput) {
  const ref = doc(db(), "orders", orderDocId(o.orderId));
  await setDoc(ref, buildFirestoreOrder(o));
  void dispatchN8n(o).catch(() => undefined);
  return orderDocId(o.orderId);
}

export async function getOrder(id: string) {
  const snap = await getDoc(doc(db(), "orders", orderDocId(id)));
  return snap.exists() ? ({ ...(snap.data() as OrderDoc), _id: snap.id }) : null;
}

export function watchOrder(id: string, cb: (o: (OrderDoc & { _id: string }) | null) => void, onErr?: (e: Error) => void): Unsubscribe {
  return onSnapshot(
    doc(db(), "orders", orderDocId(id)),
    (s) => cb(s.exists() ? { ...(s.data() as OrderDoc), _id: s.id } : null),
    (e) => onErr?.(e),
  );
}

export function watchUserOrders(uid: string, cb: (o: (OrderDoc & { _id: string })[]) => void, onErr?: (e: Error) => void) {
  const q = query(collection(db(), "orders"), where("userId", "==", uid), orderBy("createdAt", "desc"));
  return onSnapshot(q, (s) => cb(s.docs.map((d) => ({ ...(d.data() as OrderDoc), _id: d.id }))), (e) => onErr?.(e));
}

export function watchAllOrders(cb: (o: (OrderDoc & { _id: string })[]) => void, onErr?: (e: Error) => void) {
  const q = query(collection(db(), "orders"), orderBy("createdAt", "desc"));
  return onSnapshot(q, (s) => cb(s.docs.map((d) => ({ ...(d.data() as OrderDoc), _id: d.id }))), (e) => onErr?.(e));
}

export async function setOrderStatus(id: string, status: string) {
  const at = new Date().toISOString();
  await updateDoc(doc(db(), "orders", orderDocId(id)), { status, updatedAt: at, statusHistory: arrayUnion({ status, at }) });
}

export async function setPaymentStatus(id: string, paymentStatus: string) {
  await updateDoc(doc(db(), "orders", orderDocId(id)), { paymentStatus, updatedAt: new Date().toISOString() });
}

export { paymentLabel };
