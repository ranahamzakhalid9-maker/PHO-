"use client";
import { useCart } from "@/store/cart";
import { useToast } from "@/store/toast";
import { productThumb } from "@/lib/utils";
import type { Product, Variant } from "@/lib/types";
import { announceAdded } from "@/components/layout/Barkat";

export function useAddToCart() {
  const add = useCart((s) => s.add);
  const push = useToast((s) => s.push);
  return (p: Product, variant?: Variant, qty = 1) => {
    const v = variant ?? p.variants[0];
    const size = v?.size ?? p.netWeight;
    const price = v?.price ?? p.price;
    add(
      {
        productId: p.id,
        slug: p.slug,
        name: `${p.name} (${size})`,
        baseName: p.name,
        size,
        price,
        originalPrice: v?.originalPrice ?? p.originalPrice,
        image: productThumb(p),
        category: p.category,
      },
      qty,
    );
    announceAdded({ image: productThumb(p), name: p.name });
    push({ title: "Added to your basket", body: `${qty} × ${p.name} · ${size}`, image: productThumb(p), action: { label: "Checkout", href: "/checkout" } });
  };
}
