"use client";
import Link from "next/link";
import { useCallback, useState } from "react";
import { Heart } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { useStore } from "@/components/providers/StoreProvider";
import { useWishlist } from "@/store/wishlist";
import { useHydrated } from "@/lib/hooks";
import { ProductCard } from "@/components/shop/ProductCard";
import { QuickView } from "@/components/shop/QuickView";
import type { Product } from "@/lib/types";

export default function WishlistPage() {
  const hydrated = useHydrated();
  const { products } = useStore();
  const ids = useWishlist((s) => s.ids);
  const [qv, setQv] = useState<Product | null>(null);
  const close = useCallback(() => setQv(null), []);
  const items = products.filter((p) => ids.includes(p.id));
  return (
    <>
      <PageHeader eyebrow="Saved Favorites" title="Your Wishlist" intro="Keep track of your favorite organic products and order whenever ready." crumbs={[{ label: "Wishlist" }]} />
      <div className="container-x py-14">
        {!hydrated ? <div className="h-64" /> : items.length === 0 ? (
          <div className="mx-auto max-w-md py-12 text-center">
            <div className="mx-auto grid size-24 place-items-center rounded-full bg-sage-100"><Heart className="size-10 text-forest-700" /></div>
            <h2 className="mt-6 font-display text-4xl">Your Wishlist is Empty</h2>
            <p className="mt-3 text-muted">Explore our organic products and click the heart icon on any product.</p>
            <Link href="/shop" className="btn btn-primary mt-8">Explore Products</Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-x-5 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((p, i) => <ProductCard key={p.id} product={p} index={i} onQuickView={setQv} />)}
          </div>
        )}
      </div>
      <QuickView product={qv} onClose={close} />
    </>
  );
}
