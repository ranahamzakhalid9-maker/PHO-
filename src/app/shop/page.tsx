import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { ShopView } from "@/components/shop/ShopView";

export const metadata: Metadata = {
  title: "Shop Organic Harvest — Stone Chakki Atta & Desi Ghee",
  description: "Explore our freshly milled chakki flours and pure desi ghee — 100% natural and unadulterated. Delivered in Islamabad & Rawalpindi.",
  alternates: { canonical: "/shop" },
};

export default function ShopPage() {
  return (
    <>
      <PageHeader image="/images/lifestyle/wheat-soft.webp" eyebrow="The Shop" title="All Available Harvest" intro="Explore our freshly milled chakki flours and pure Desi Ghee — 100% natural and unadulterated." crumbs={[{ label: "Shop" }]} />
      <Suspense fallback={<div className="container-x py-24 text-center text-muted">Loading products…</div>}>
        <ShopView />
      </Suspense>
    </>
  );
}
