"use client";
import Image from "next/image";
import { motion } from "motion/react";
import { SectionHeading } from "./SectionHeading";
import { cn } from "@/lib/utils";

/* Lifestyle photos (Unsplash License, free for commercial use). Illustrative, not photos of our own farm or kitchen. */
const TILES = [
  { src: "/images/lifestyle/wheat-field-sunrise.webp", t: "It all starts with good wheat", s: "Golden fields at harvest time", cls: "col-span-2 row-span-2" },
  { src: "/images/lifestyle/wheat-grains.webp", t: "Whole grain", s: "Nothing removed", cls: "" },
  { src: "/images/lifestyle/flour-sieve.webp", t: "Stone-ground atta", s: "Milled slow and cool", cls: "row-span-2" },
  { src: "/images/lifestyle/wheat-sunlit.webp", t: "Sun-ripened", s: "Picked when it's ready", cls: "" },
  { src: "/images/lifestyle/roti-thali.webp", t: "Soft rotis every day", s: "For the whole family", cls: "col-span-2" },
  { src: "/images/lifestyle/naan-salan.webp", t: "Made for the desi dastarkhwan", s: "Naan, paratha and roti", cls: "col-span-2" },
];

export function FieldToTable() {
  return (
    <section className="relative isolate overflow-hidden bg-gradient-to-b from-sage-100 via-cream-50 to-gold-100 py-24 md:py-36" data-barkat-moment="nature" aria-labelledby="ftt-title">
      <div className="pointer-events-none absolute -z-10 -left-32 top-1/4 size-[420px] rounded-full bg-gold-300/40 blur-3xl" />
      <div className="container-x">
        <SectionHeading id="ftt-title" eyebrow="From field to dastarkhwan" title="Grown golden, served warm" kicker="From sunny wheat fields to the chakki to the roti on your table: this is the food we care about." />
        <div className="mt-14 grid auto-rows-[150px] grid-cols-2 gap-3 sm:auto-rows-[190px] md:auto-rows-[220px] md:grid-cols-4 md:gap-4">
          {TILES.map((x, i) => (
            <motion.figure
              key={x.src}
              initial={{ opacity: 0, y: 30, scale: 0.97 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.8, delay: i * 0.07, ease: [0.16, 1, 0.3, 1] }}
              className={cn("group relative overflow-hidden rounded-[22px] bg-cream-200 shadow-[0_20px_50px_-30px_rgba(13,58,36,0.6)] md:rounded-[30px]", x.cls)}
            >
              <Image src={x.src} alt={x.t} fill sizes="(max-width:768px) 100vw, 50vw" className="object-cover transition-transform duration-[1.4s] ease-[var(--ease-out-expo)] group-hover:scale-[1.08]" />
              <div className="absolute inset-0 bg-gradient-to-t from-forest-950/75 via-forest-950/10 to-transparent" />
              <figcaption className="absolute inset-x-0 bottom-0 p-3.5 text-cream-50 md:p-5">
                <span className="block font-display text-base leading-tight md:text-2xl">{x.t}</span>
                <span className="mt-0.5 block text-[11px] font-semibold text-gold-300 md:text-xs">{x.s}</span>
              </figcaption>
            </motion.figure>
          ))}
        </div>
        <p className="mt-4 text-right text-[11px] text-muted">Lifestyle photos for illustration · Unsplash</p>
      </div>
    </section>
  );
}
