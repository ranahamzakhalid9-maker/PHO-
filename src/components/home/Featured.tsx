"use client";
import Link from "next/link";
import { useCallback, useState } from "react";
import { ArrowRight } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import { ProductCard } from "@/components/shop/ProductCard";
import { QuickView } from "@/components/shop/QuickView";
import { MagneticButton } from "@/components/ui/magnetic-button";
import { SectionHeading } from "./SectionHeading";
import type { Product } from "@/lib/types";

export function Featured() {
  const { products } = useStore();
  const [qv, setQv] = useState<Product | null>(null);
  const close = useCallback(() => setQv(null), []);
  return (
    <section className="relative isolate overflow-hidden bg-gradient-to-b from-cream-50 via-cream-50 to-sage-100 py-24 md:py-36" aria-labelledby="feat-title">
      <div className="pointer-events-none absolute -z-10 rounded-full blur-3xl right-[-10%] top-1/3 size-[480px] bg-sage-300/40" />
      <div className="relative container-x">
        <SectionHeading id="feat-title" eyebrow="Fresh Batches" title="Featured Organic Products" kicker="Freshly milled chakki flours and pure Desi Ghee — choose your pack size and add to your basket." />
        <div className="mt-14 grid grid-cols-1 gap-x-5 gap-y-12 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3">
          {products.map((p, i) => (
            <ProductCard key={p.id} product={p} index={i} onQuickView={setQv} />
          ))}
        </div>
        <div className="mt-16 flex justify-center">
          <MagneticButton asChild>
            <Link href="/shop" className="btn btn-primary">Explore the full shop <ArrowRight className="size-4" /></Link>
          </MagneticButton>
        </div>
      </div>
      <QuickView product={qv} onClose={close} />
    </section>
  );
}
