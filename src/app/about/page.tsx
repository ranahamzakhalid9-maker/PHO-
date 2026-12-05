import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageHeader } from "@/components/layout/PageHeader";
import { ABOUT, PROCESS } from "@/data/business";
import { STORE_PRODUCTS } from "@/data/storeCatalog";
import { rs } from "@/lib/utils";
import { StoryVideo } from "@/components/home/StoryVideo";

export const metadata: Metadata = {
  title: "About Us & Sourcing Promise",
  description: "Pure Food. Honest Sourcing. A Better Harvest. Learn how Pure Harvest Organics sources, stone-mills and delivers in Islamabad & Rawalpindi.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <>
      <PageHeader image="/images/lifestyle/wheat-field-sunrise.webp" eyebrow="About Pure Harvest Organics" title="Pure Food. Honest Sourcing. A Better Harvest." crumbs={[{ label: "Our Story" }]} />
      <section className="container-x grid grid-cols-1 gap-12 py-20 md:grid-cols-2 md:py-28">
        <div className="space-y-6 text-lg leading-relaxed text-forest-900/80">
          {ABOUT.intro.map((t) => <p key={t}>{t}</p>)}
        </div>
        <div className="relative aspect-[4/3] overflow-hidden rounded-[36px]">
          <Image src="/images/brand/farm-scene.webp" alt="Pure Harvest flour and ghee in a golden wheat field" fill sizes="(max-width:768px) 100vw, 50vw" className="object-cover" />
        </div>
      </section>
      <StoryVideo />
      <section className="bg-forest-950 py-20 text-cream-50 md:py-28">
        <div className="container-x grid grid-cols-1 gap-12 md:grid-cols-[1fr_1.2fr]">
          <div>
            <p className="eyebrow text-gold-300">Our Philosophy</p>
            <h2 className="mt-4 font-display text-5xl leading-none md:text-6xl">🌾 From the Farm to Your Family</h2>
          </div>
          <div className="space-y-5 text-cream-50/80">
            {ABOUT.philosophy.map((t) => <p key={t}>{t}</p>)}
            <p>Direct fresh delivery in Islamabad &amp; Rawalpindi with Cash on Delivery.</p>
          </div>
        </div>
        <ol className="container-x mt-16 grid grid-cols-1 gap-4 md:grid-cols-4">
          {PROCESS.map((s, i) => (
            <li key={s.title} className="rounded-[28px] border border-white/10 p-6">
              <span className="font-display text-sm italic text-gold-300">Step 0{i + 1}</span>
              <h3 className="mt-3 font-display text-2xl">{s.title}</h3>
              <p className="mt-2 text-sm text-cream-50/70">{s.body}</p>
            </li>
          ))}
        </ol>
      </section>
      <section className="container-x py-20 md:py-28">
        <p className="eyebrow text-sage-500">Our Products</p>
        <h2 className="mt-4 font-display text-5xl">Carefully selected staples for everyday nutrition</h2>
        <ul className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-2">
          {STORE_PRODUCTS.map((p) => (
            <li key={p.id}>
              <Link href={`/shop/${p.slug}`} className="group flex items-center gap-5 rounded-[28px] border border-forest-900/10 bg-white p-4 hover:shadow-lg">
                <span className="relative size-24 shrink-0 overflow-hidden rounded-2xl"><Image src={p.localThumb ?? p.image} alt="" fill sizes="96px" className="object-cover transition-transform duration-700 group-hover:scale-110" /></span>
                <span><b className="block font-display text-xl">{p.name}</b><span className="text-sm text-muted">{p.unitRate} · from {rs(p.price)}</span></span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <section className="bg-sage-100 py-20 md:py-28">
        <div className="container-x grid grid-cols-1 gap-12 md:grid-cols-2">
          <div>
            <p className="eyebrow text-sage-500">Our Vision</p>
            <h2 className="mt-4 font-display text-5xl leading-none">🌱 From Pakistan&apos;s Farms to Pakistani Homes</h2>
          </div>
          <div className="space-y-5 text-forest-900/80">
            {ABOUT.vision.map((t) => <p key={t}>{t}</p>)}
            <p className="border-l-2 border-gold-500 pl-5 font-display text-2xl text-forest-900">{ABOUT.commitment}</p>
            <Link href="/shop" className="btn btn-primary">Shop the harvest</Link>
          </div>
        </div>
      </section>
    </>
  );
}
