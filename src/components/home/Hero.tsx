"use client";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowDown, ArrowRight, Leaf, MapPin } from "lucide-react";
import SplitText from "@/components/reactbits/SplitText";
import CircularText from "@/components/reactbits/CircularText";
import { MagneticButton } from "@/components/ui/magnetic-button";
import { useReducedMotionPref, useWebGLSupport } from "@/lib/hooks";
import { useStore } from "@/components/providers/StoreProvider";
import { TRUST_POINTS } from "@/data/business";
import type { ScrollState } from "@/components/three/HeroScene";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const HeroScene = dynamic(() => import("@/components/three/HeroScene"), { ssr: false });

/** Static, layered fallback (reduced motion / no WebGL / while the 3D scene streams in). */
function Poster({ hidden }: { hidden: boolean }) {
  return (
    <div className={`pointer-events-none absolute inset-0 transition-opacity duration-1000 ${hidden ? "opacity-0" : "opacity-100"}`} aria-hidden="true">
      <div className="absolute left-1/2 top-[46%] flex w-[min(92vw,820px)] -translate-x-1/2 -translate-y-1/2 items-end justify-center gap-[2%]">
        <div className="relative aspect-[4/5] w-[30%] -rotate-6 overflow-hidden rounded-3xl shadow-2xl">
          <Image src="/images/products/stone-grounded-wheat-flour-sm.webp" alt="" fill sizes="25vw" className="object-cover" priority />
        </div>
        <div className="relative z-10 aspect-[4/5] w-[36%] -translate-y-6 overflow-hidden rounded-3xl shadow-2xl">
          <Image src="/images/products/premium-desi-wheat-flour-sm.webp" alt="" fill sizes="30vw" className="object-cover" priority />
        </div>
        <div className="relative aspect-square w-[30%] rotate-6 overflow-hidden rounded-3xl shadow-2xl">
          <Image src="/images/products/premium-desi-ghee-sm.webp" alt="" fill sizes="25vw" className="object-cover" priority />
        </div>
      </div>
    </div>
  );
}

export function Hero() {
  const { content } = useStore();
  const section = useRef<HTMLElement>(null);
  const scroll = useRef<ScrollState>({ progress: 0 }).current;
  const reduced = useReducedMotionPref();
  const webgl = useWebGLSupport();
  const [ready, setReady] = useState(false);
  const use3D = webgl === true && !reduced;

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        ScrollTrigger.create({
          trigger: section.current,
          start: "top top",
          end: "bottom bottom",
          scrub: true,
          onUpdate: (s) => (scroll.progress = s.progress),
        });
        gsap.to("[data-hero-copy]", {
          yPercent: -30,
          opacity: 0,
          ease: "none",
          scrollTrigger: { trigger: section.current, start: "top top", end: "45% top", scrub: true },
        });
        gsap.to("[data-hero-bgword]", {
          xPercent: -18,
          ease: "none",
          scrollTrigger: { trigger: section.current, start: "top top", end: "bottom bottom", scrub: true },
        });
        gsap.fromTo(
          "[data-hero-outro]",
          { opacity: 0, y: 60 },
          { opacity: 1, y: 0, ease: "none", scrollTrigger: { trigger: section.current, start: "45% top", end: "80% top", scrub: true } },
        );
        gsap.from("[data-hero-fade]", { opacity: 0, y: 24, duration: 1.1, stagger: 0.12, delay: 0.5, ease: "expo.out" });
      });
      return () => mm.revert();
    },
    { scope: section },
  );

  return (
    <section ref={section} className="relative h-[100svh] md:h-[230vh]" aria-labelledby="hero-title">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        {/* layered environment */}
        <div className="absolute inset-0 bg-[radial-gradient(120%_80%_at_70%_10%,#fff6de_0%,#fde7b0_35%,#e3efc9_70%,#b9dca4_100%)]" />
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-sage-300/70 via-sage-200/30 to-transparent" />
        <div className="grain absolute inset-0 overflow-hidden" />
        <div
          data-hero-bgword
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-[18%] whitespace-nowrap font-display text-[34vw] font-semibold leading-none tracking-[-0.06em] text-forest-900/[0.035] md:top-[8%] md:text-[26vw]"
        >
          Harvest · Harvest
        </div>

        {use3D && <HeroScene scroll={scroll} onReady={() => setTimeout(() => setReady(true), 250)} />}
        <Poster hidden={use3D && ready} />

        {/* copy */}
        <div data-hero-copy className="container-x relative z-10 flex h-full flex-col justify-end pb-28 pt-28 md:justify-between md:pb-14 md:pt-32">
          <div className="max-w-xl">
            <p data-hero-fade className="eyebrow mb-5 inline-flex items-center gap-2 rounded-full border border-forest-900/10 bg-cream-50/70 px-3 py-2 text-forest-700 backdrop-blur">
              <MapPin className="size-3.5 text-gold-500" /> {content.heroEyebrow}
            </p>
            <SplitText
              text={content.heroTitle}
              tag="h1"
              className="font-display text-[clamp(3.4rem,9.5vw,8.5rem)] font-medium leading-[0.92] tracking-[-0.045em] text-forest-900"
              splitType="chars"
              effect="rise"
              mask
              delay={45}
              duration={1.1}
              trigger="load"
              textAlign="left"
              hoverEffect="lift"
              accentColor="#e3a21a"
            />
            <span id="hero-title" className="sr-only">{content.heroTitle} — Premium Organic Food & Natural Products</span>
          </div>

          <div className="mt-6 flex flex-col gap-8 md:mt-0 md:flex-row md:items-end md:justify-between">
            <div className="max-w-md">
              <p data-hero-fade className="text-[15px] leading-relaxed text-forest-900/75 md:text-base">{content.heroSubtitle}</p>
              <div data-hero-fade className="mt-7 flex flex-wrap gap-3">
                <MagneticButton asChild>
                  <Link href="/shop" className="btn btn-primary">
                    Shop the Harvest <ArrowRight className="size-4" />
                  </Link>
                </MagneticButton>
                <MagneticButton asChild strength={0.25}>
                  <Link href="/about" className="btn btn-ghost bg-cream-50/60 text-forest-900 backdrop-blur">
                    Our Sourcing Promise
                  </Link>
                </MagneticButton>
              </div>
            </div>
            <div data-hero-fade className="hidden items-center gap-6 md:flex">
              <CircularText text="PURE • NATURAL • TRADITIONAL • " size={132} fontSize={11} spinDuration={22} onHover="speedUp" color="#173024">
                <span className="grid size-14 place-items-center rounded-full bg-forest-800 text-gold-300"><Leaf className="size-6" /></span>
              </CircularText>
            </div>
          </div>
        </div>

        {/* scroll outro: trust points revealed as the products part */}
        <div data-hero-outro className="pointer-events-none absolute inset-x-0 bottom-10 z-10 hidden opacity-0 md:block">
          <ul className="container-x grid grid-cols-4 gap-4">
            {TRUST_POINTS.map((t) => (
              <li key={t.title} className="rounded-3xl border border-forest-900/10 bg-cream-50/75 p-5 backdrop-blur-md">
                <p className="font-display text-xl text-forest-900">{t.title}</p>
                <p className="mt-1 text-sm text-muted">{t.body}</p>
              </li>
            ))}
          </ul>
        </div>

        <div data-hero-fade className="absolute bottom-6 left-1/2 z-10 hidden -translate-x-1/2 flex-col items-center gap-2 text-[10px] font-bold uppercase tracking-[0.3em] text-forest-900/60 md:flex">
          Scroll
          <ArrowDown className="size-4 animate-bounce" />
        </div>
      </div>
    </section>
  );
}
