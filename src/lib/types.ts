// Product shape mirrors the legacy storefront record 1:1 so existing data stays compatible.
export interface Variant {
  size: string;
  price: number;
  originalPrice: number;
  /** Optional stock count per variant (new, admin-managed). Undefined = not tracked. */
  stock?: number;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  category: string;
  categorySlug: string;
  price: number;
  originalPrice: number;
  discountPercent: number;
  unitRate: string;
  /** Legacy display rating — source unverified (see MIGRATION.md). Not shown as a review claim. */
  rating: number;
  reviewsCount: number;
  image: string;
  gallery: string[];
  description: string;
  detailedDescription: string;
  netWeight: string;
  origin: string;
  inStock: boolean;
  stockStatus: string;
  bestseller: boolean;
  isOrganic: boolean;
  benefits: string[];
  ingredients: string;
  howToUse: string;
  storageInstructions: string;
  deliveryInfo: string;
  shelfLife: string;
  tags: string[];
  variants: Variant[];
  localImage?: string;
  localThumb?: string;
  /** Admin-managed fields (optional, new) */
  active?: boolean;
  updatedAt?: string;
}

export interface Category {
  slug: string;
  name: string;
  /** Long label used on the legacy footer, e.g. "Flour & Atta (Chakki Fresh)" */
  label: string;
  description: string;
  image: string;
  order: number;
}

export interface CartLine {
  key: string; // productId::size
  productId: string;
  slug: string;
  name: string; // "Premium Desi Wheat Flour (5 kg)" — matches legacy naming
  baseName: string;
  size: string;
  price: number;
  originalPrice: number;
  image: string;
  category: string;
  quantity: number;
}

export type DeliveryMethod = "standard" | "express";
export type PaymentMethod = "cod" | "wallet" | "card";

export interface ShippingInfo {
  fullName: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  state: string;
  postalCode: string;
}

export type OrderStatus = "pending" | "confirmed" | "processing" | "dispatched" | "delivered" | "cancelled";

export interface OrderItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  netWeight: string;
  image: string;
}

/** Firestore `orders/{id}` document — legacy schema + additive fields. */
export interface OrderDoc {
  orderId: string;
  source: string;
  storeName: string;
  status: OrderStatus | string;
  customer: ShippingInfo;
  items: OrderItem[];
  subtotal: number;
  deliveryMethod: DeliveryMethod;
  deliveryPrice: number;
  discountAmount: number;
  total: number;
  paymentMethod: PaymentMethod;
  createdAt: string;
  updatedAt: string;
  // additive
  couponCode?: string | null;
  userId?: string | null;
  paymentStatus?: "unpaid" | "awaiting_wallet_payment" | "paid";
  publicTracking?: boolean;
  statusHistory?: { status: string; at: string }[];
}

export interface Coupon {
  code: string;
  percent: number;
  active: boolean;
  description?: string;
}

export interface SiteContent {
  announcement: string;
  heroEyebrow: string;
  heroTitle: string;
  heroSubtitle: string;
  /** YouTube link shown on the Our Story page */
  storyVideo?: string;
}
