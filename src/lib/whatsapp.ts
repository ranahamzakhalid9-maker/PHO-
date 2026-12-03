// Message formats copied from the legacy storefront so the team's WhatsApp workflow is unchanged.
import { BUSINESS } from "@/data/business";
import type { CartLine, DeliveryMethod, PaymentMethod, ShippingInfo } from "./types";

export function waLink(text: string, phone: string = BUSINESS.whatsappIntl) {
  return `https://api.whatsapp.com/send?phone=${phone}&text=${encodeURIComponent(text)}`;
}

export function paymentLabel(m: PaymentMethod) {
  return m === "cod" ? "Cash on Delivery (COD)" : m === "card" ? "Credit / Debit Card" : "Easypaisa / JazzCash Mobile Wallet";
}

export function productInquiry(p: { name: string; netWeight: string; price: number; category: string }, qty = 1) {
  return `🌿 *PRODUCT INQUIRY / QUICK ORDER* 🌿
━━━━━━━━━━━━━━━━━━━━
Assalam-o-Alaikum, I want to order the following product from *Pure Harvest Organic*:

📦 *Product:* ${p.name}
⚖️ *Net Weight:* ${p.netWeight}
🔢 *Quantity:* ${qty}
💵 *Price:* Rs. ${(p.price * qty).toLocaleString()} (Rs. ${p.price.toLocaleString()} each)
🏷️ *Category:* ${p.category}

Please confirm availability and how I can place my order. Thank you!`;
}

export function orderMessage(o: {
  orderId: string;
  shippingInfo: ShippingInfo;
  cartItems: CartLine[];
  subtotal: number;
  deliveryMethod: DeliveryMethod;
  deliveryPrice: number;
  discountAmount: number;
  total: number;
  paymentMethod: PaymentMethod;
}) {
  const items = o.cartItems
    .map(
      (l, i) =>
        `${i + 1}. *${l.name}* (${l.size})\n   Quantity: ${l.quantity} × Rs. ${l.price.toLocaleString()} = Rs. ${(l.price * l.quantity).toLocaleString()}`,
    )
    .join("\n\n");
  const ship = o.deliveryMethod === "express" ? "Express Delivery (1-2 Days)" : "Standard Delivery (3-5 Days)";
  const s = o.shippingInfo;
  return `🌿 *NEW ORDER - PURE HARVEST ORGANIC* 🌿
━━━━━━━━━━━━━━━━━━━━
📋 *Order ID:* ${o.orderId}
👤 *Customer Name:* ${s.fullName}
📞 *Phone Number:* ${s.phone}
✉️ *Email:* ${s.email || "N/A"}
📍 *Delivery Address:*
${s.address}, ${s.city}, ${s.state} (${s.postalCode})

🛒 *ORDERED ITEMS (${o.cartItems.length}):*
━━━━━━━━━━━━━━━━━━━━
${items}

━━━━━━━━━━━━━━━━━━━━
💰 *Subtotal:* Rs. ${o.subtotal.toLocaleString()}
🚚 *Shipping (${ship}):* Rs. ${o.deliveryPrice.toLocaleString()}
🏷️ *Discount:* ${o.discountAmount > 0 ? `− Rs. ${o.discountAmount.toLocaleString()}` : "Rs. 0"}
✨ *NET TOTAL:* Rs. ${o.total.toLocaleString()}

💳 *Payment Method:* ${paymentLabel(o.paymentMethod)}
━━━━━━━━━━━━━━━━━━━━
🌱 *Please confirm my order dispatch & delivery schedule. Thank you!*`;
}
