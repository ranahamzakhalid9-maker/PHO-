"use client";
import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import ScrollReveal from "@/components/reactbits/ScrollReveal";
import ScrollVelocity from "@/components/reactbits/ScrollVelocity";
import { ABOUT } from "@/data/business";
import { ArrowUpRight } from "lucide-react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export function Marquee() {
  return (
    <section aria-label="Pure Harvest promises" className="relative z-10 overflow-hidden bg-gradient-to-r from-forest-800 via-forest-600 to-forest-800 py-6 text-gold-300 md:py-8">
      <ScrollVelocity
        texts={["Chakki Fresh  ✺  Stone-Ground  ✺  Zero Preservatives  ✺  Pure Desi Ghee  ✺  ", "Islamabad & Rawalpindi  ✺  Cash on Delivery  ✺  Small-Batch Milling  ✺  "]}
        velocity={45}
        className="font-display text-[2.4rem] font-medium italic tracking-tight md:text-[4.5rem]"
        numCopies={4}
        fadeEdges
      />
    </section>
  );
}

export function BrandStory() {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.utils.toArray<HTMLElement>("[data-clip]").forEach((el) => {
          gsap.fromTo(el, { clipPath: "inset(18% 12% 18% 12% round 32px)" }, { clipPath: "inset(0% 0% 0% 0% round 32px)", ease: "none", scrollTrigger: { trigger: el, start: "top 90%", end: "top 30%", scrub: true } });
          const img = el.querySelector("img");
          if (img) gsap.fromTo(img, { scale: 1.3, yPercent: -6 }, { scale: 1, yPercent: 6, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } });
        });
        gsap.to("[data-float-pack]", { yPercent: -40, rotate: 6, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true } });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} className="relative isolate overflow-hidden bg-gradient-to-b from-cream-50 via-sage-100 to-cream-50 py-24 md:py-40" aria-labelledby="story-title">
      <div className="pointer-events-none absolute -z-10 rounded-full blur-3xl -right-32 top-10 size-[420px] bg-gold-300/40" />
      <div className="pointer-events-none absolute -z-10 rounded-full blur-3xl -left-40 bottom-0 size-[380px] bg-sage-300/50" />
      <div className="container-x">
        <p className="eyebrow mb-8 text-sage-500" id="story-title">Our Sourcing Promise — Est. Islamabad</p>
        <ScrollReveal
          baseOpacity={0.12}
          enableBlur
          baseRotation={2}
          blurStrength={6}
          containerClassName="max-w-5xl"
          textClassName="font-display text-[clamp(1.9rem,4.6vw,4.2rem)] leading-[1.08] tracking-[-0.03em] text-forest-900"
        >
          {ABOUT.mission + " " + "Honest food, transparent sourcing, and an unwavering commitment to quality."}
        </ScrollReveal>

        <div className="mt-20 grid grid-cols-1 gap-6 md:mt-28 md:grid-cols-12 md:gap-8">
          <figure data-clip className="relative aspect-[4/5] overflow-hidden rounded-[32px] md:col-span-5 md:aspect-[4/5]">
            <Image src="/images/brand/farm-scene.webp" alt="Pure Harvest flour and ghee in a golden wheat field" fill sizes="(max-width:768px) 100vw, 40vw" className="object-cover" />
            <figcaption className="absolute bottom-4 left-4 rounded-full bg-cream-50/85 px-3 py-1.5 text-xs font-bold text-forest-800 backdrop-blur">📍 Sourced from select ethical growers in Pakistan</figcaption>
          </figure>
          <div className="flex flex-col justify-between gap-10 md:col-span-7 md:pl-8">
            <div className="grid grid-cols-1 gap-8 sm:grid-cols-2">
              {ABOUT.philosophy.map((t, i) => (
                <div key={i} className="border-t border-forest-900/15 pt-5">
                  <span className="font-display text-sm italic text-gold-500">0{i + 1}</span>
                  <p className="mt-3 text-[15px] leading-relaxed text-forest-900/80">{t}</p>
                </div>
              ))}
            </div>
            <figure data-clip className="relative aspect-[16/10] overflow-hidden rounded-[32px] bg-forest-800">
              <Image src="/images/products/premium-desi-ghee.webp" alt="Pure Harvest Premium Desi Ghee jar" fill sizes="(max-width:768px) 100vw, 55vw" className="object-cover object-[50%_40%]" />
              <div className="absolute inset-0 bg-gradient-to-t from-forest-950/70 via-transparent to-transparent" />
              <div className="absolute bottom-6 left-6 right-6 flex items-end justify-between gap-4 text-cream-50">
                <p className="max-w-xs font-display text-2xl leading-tight md:text-3xl">From Pakistan&apos;s farms to Pakistani homes.</p>
                <Link href="/about" className="grid size-14 shrink-0 place-items-center rounded-full bg-gold-400 text-forest-950 transition-transform hover:rotate-45" aria-label="Read our story">
                  <ArrowUpRight className="size-6" />
                </Link>
              </div>
            </figure>
          </div>
        </div>
      </div>
      <div data-float-pack aria-hidden="true" className="pointer-events-none absolute -right-16 top-24 hidden w-56 rotate-[-8deg] opacity-90 lg:block">
        <div className="relative aspect-[4/5] overflow-hidden rounded-3xl shadow-2xl">
          <Image src="/images/products/premium-multigrain-flour-sm.webp" alt="" fill sizes="224px" className="object-cover" />
        </div>
      </div>
    </section>
  );
}
