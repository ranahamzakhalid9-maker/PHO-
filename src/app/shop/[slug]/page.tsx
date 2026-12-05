import type { Metadata } from "next";
import { STORE_PRODUCTS } from "@/data/storeCatalog";
import { ProductDetail } from "@/components/shop/ProductDetail";

// Static pages for the existing catalog; admin-added products render client-side from Firestore.
export const dynamicParams = true;
export function generateStaticParams() {
  return STORE_PRODUCTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = STORE_PRODUCTS.find((x) => x.slug === slug);
  if (!p) return { title: "Product" };
  return {
    title: `${p.name} — ${p.unitRate}`,
    description: p.description,
    alternates: { canonical: `/shop/${p.slug}` },
    openGraph: { title: p.name, description: p.description, images: [{ url: p.localImage ?? p.image }] },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = STORE_PRODUCTS.find((x) => x.slug === slug);
  const ld = p && {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    description: p.description,
    image: p.image,
    category: p.category,
    brand: { "@type": "Brand", name: "Pure Harvest Organic" },
    offers: p.variants.map((v) => ({
      "@type": "Offer",
      name: v.size,
      price: v.price,
      priceCurrency: "PKR",
      availability: p.inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      areaServed: ["Islamabad", "Rawalpindi"],
    })),
  };
  return (
    <>
      {ld && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />}
      <ProductDetail slug={slug} initial={p} />
    </>
  );
}
