"use client";
import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import { SectionHeading } from "./SectionHeading";

export function Categories() {
  const { categories, products } = useStore();
  return (
    <section className="relative isolate overflow-hidden bg-gradient-to-br from-gold-100 via-cream-100 to-earth-100 py-24 md:py-36" aria-labelledby="cat-title">
      <div className="pointer-events-none absolute -z-10 rounded-full blur-3xl -left-24 -top-24 size-[360px] bg-gold-300/50" />
      <div className="pointer-events-none absolute -z-10 rounded-full blur-3xl -bottom-32 right-0 size-[420px] bg-earth-500/20" />
      <div className="container-x">
        <SectionHeading id="cat-title" eyebrow="Curated Harvest" title="Browse by Category" kicker={`${categories.length} collections · ${products.length} products`} />
        <div className="mt-14 grid grid-cols-1 gap-5 md:grid-cols-2 md:gap-6">
          {categories.map((c, i) => {
            const count = products.filter((p) => p.categorySlug === c.slug).length;
            return (
              <motion.div key={c.slug} initial={{ opacity: 0, y: 60 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-80px" }} transition={{ duration: 0.9, delay: i * 0.12, ease: [0.16, 1, 0.3, 1] }}>
                <Link href={`/shop?category=${c.slug}`} className="group relative block aspect-[4/5] overflow-hidden rounded-[36px] bg-forest-900 md:aspect-[5/6]">
                  <Image src={c.image} alt={c.name} fill sizes="(max-width:768px) 100vw, 50vw" className="object-cover transition-all duration-[1.4s] ease-[var(--ease-out-expo)] group-hover:scale-110 group-hover:opacity-60" />
                  <div className="absolute inset-0 bg-gradient-to-t from-forest-950/90 via-forest-950/10 to-transparent" />
                  {/* curtain */}
                  <div className="absolute inset-x-0 bottom-0 h-0 bg-forest-900/85 backdrop-blur-sm transition-all duration-700 ease-[var(--ease-out-expo)] group-hover:h-full" />
                  <div className="absolute inset-0 flex flex-col justify-between p-7 text-cream-50 md:p-10">
                    <div className="flex items-start justify-between">
                      <span className="rounded-full border border-cream-50/30 px-3 py-1.5 text-xs font-bold backdrop-blur">{String(count).padStart(2, "0")} products</span>
                      <span className="grid size-14 place-items-center rounded-full bg-cream-50 text-forest-900 transition-all duration-500 group-hover:rotate-45 group-hover:bg-gold-400">
                        <ArrowUpRight className="size-6" />
                      </span>
                    </div>
                    <div>
                      <p className="eyebrow text-gold-300">0{i + 1} — Collection</p>
                      <h3 className="mt-3 font-display text-4xl leading-none md:text-6xl">{c.name}</h3>
                      <p className="mt-0 max-h-0 overflow-hidden text-sm leading-relaxed text-cream-50/80 opacity-0 transition-all duration-700 group-hover:mt-4 group-hover:max-h-40 group-hover:opacity-100 md:max-w-md md:text-base">
                        {c.description}
                      </p>
                    </div>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
