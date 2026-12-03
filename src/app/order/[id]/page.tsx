import type { Metadata } from "next";
import { Suspense } from "react";
import { OrderView } from "@/components/shop/OrderView";

export const metadata: Metadata = { title: "Your Order", robots: { index: false, follow: false } };

export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <Suspense fallback={<div className="min-h-[70vh]" />}>
      <OrderView id={decodeURIComponent(id)} />
    </Suspense>
  );
}
