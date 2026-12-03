"use client";
import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowRight, Check } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import { productImage, rs } from "@/lib/utils";
import { useAddToCart } from "@/components/shop/useAddToCart";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const SIGNATURE = [
  { slug: "stone-grounded-wheat-flour", tone: "#145c36", accent: "#f4bf3f", line: "Slow stone. Living grain." },
  { slug: "premium-multigrain-flour", tone: "#8c3b1c", accent: "#fad97f", line: "Five grains. One roti." },
  { slug: "premium-desi-ghee", tone: "#7a5200", accent: "#ffe08a", line: "Liquid gold, the bilona way." },
];

export function Signature() {
  const { products } = useStore();
  const addToCart = useAddToCart();
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const items = SIGNATURE.map((s) => ({ ...s, p: products.find((p) => p.slug === s.slug) })).filter((x) => x.p);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        const el = track.current!;
        const dist = () => el.scrollWidth - window.innerWidth;
        const tween = gsap.to(el, {
          x: () => -dist(),
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top top", end: () => `+=${dist()}`, pin: true, scrub: 0.8, invalidateOnRefresh: true, anticipatePin: 1 },
        });
        gsap.utils.toArray<HTMLElement>("[data-sig-panel]").forEach((panel) => {
          const img = panel.querySelector("[data-sig-img]");
          const word = panel.querySelector("[data-sig-word]");
          gsap.fromTo(img, { rotate: -8, scale: 0.85, y: 60 }, { rotate: 3, scale: 1, y: -20, ease: "none", scrollTrigger: { trigger: panel, containerAnimation: tween, start: "left right", end: "right left", scrub: true } });
          gsap.fromTo(word, { xPercent: 20 }, { xPercent: -30, ease: "none", scrollTrigger: { trigger: panel, containerAnimation: tween, start: "left right", end: "right left", scrub: true } });
        });
        // background tone morph
        items.forEach((it, i) => {
          if (i === 0) return;
          ScrollTrigger.create({
            trigger: `[data-sig-panel="${i}"]`,
            containerAnimation: tween,
            start: "left 60%",
            end: "right 60%",
            onToggle: (self) => self.isActive && gsap.to(root.current, { backgroundColor: it.tone, duration: 0.8 }),
            onLeaveBack: () => gsap.to(root.current, { backgroundColor: items[i - 1].tone, duration: 0.8 }),
          });
        });
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [items.length] },
  );

  return (
    <section ref={root} className="relative overflow-hidden text-cream-50" style={{ backgroundColor: SIGNATURE[0].tone }} aria-labelledby="sig-title">
      <div className="container-x pt-24 lg:absolute lg:inset-x-0 lg:top-10 lg:z-10 lg:pt-0">
        <p className="eyebrow flex items-center gap-3 text-gold-300"><span className="h-px w-8 bg-gold-300" />Signature Products</p>
        <h2 id="sig-title" className="mt-4 font-display text-4xl leading-none md:text-5xl">Made the slow way.</h2>
      </div>
      <div ref={track} className="flex flex-col lg:h-screen lg:w-max lg:flex-row">
        {items.map(({ p, accent, line }, i) => {
          const product = p!;
          const v = product.variants[0];
          return (
            <article key={product.id} data-sig-panel={i} className="relative flex min-h-[100svh] w-full items-center overflow-hidden py-24 lg:h-screen lg:w-screen lg:py-0">
              <div data-sig-word aria-hidden="true" className="pointer-events-none absolute left-0 top-1/2 -translate-y-1/2 whitespace-nowrap font-display text-[28vw] font-semibold leading-none tracking-[-0.06em] text-transparent [-webkit-text-stroke:1px_rgba(251,248,241,0.16)] lg:text-[20vw]">
                {product.name.split(" ").slice(-2).join(" ")}
              </div>
              <div className="container-x relative grid grid-cols-1 items-center gap-12 lg:grid-cols-2">
                <div data-sig-img className="relative mx-auto aspect-[4/5] w-[78%] max-w-[460px] lg:w-full">
                  <div className="absolute -inset-6 rounded-full blur-3xl" style={{ background: `radial-gradient(circle, ${accent}55, transparent 70%)` }} />
                  <div className="relative h-full w-full overflow-hidden rounded-[36px] shadow-[0_40px_80px_-30px_rgba(0,0,0,0.6)]">
                    <Image src={productImage(product)} alt={product.name} fill sizes="(max-width:1024px) 80vw, 40vw" className="object-cover" />
                  </div>
                  <span className="absolute -right-3 top-10 rounded-full px-4 py-2 text-xs font-extrabold text-forest-950 shadow-lg md:-right-6" style={{ background: accent }}>{product.unitRate}</span>
                </div>
                <div className="max-w-xl">
                  <p className="font-display text-lg italic" style={{ color: accent }}>0{i + 1} / 0{items.length} — {line}</p>
                  <h3 className="mt-4 font-display text-5xl leading-[0.95] tracking-[-0.03em] md:text-7xl">{product.name}</h3>
                  <p className="mt-6 text-[15px] leading-relaxed text-cream-50/75 md:text-base">{product.detailedDescription}</p>
                  <ul className="mt-6 space-y-2.5">
                    {product.benefits.slice(0, 3).map((b) => (
                      <li key={b} className="flex gap-3 text-sm text-cream-50/85"><Check className="mt-0.5 size-4 shrink-0" style={{ color: accent }} />{b}</li>
                    ))}
                  </ul>
                  <div className="mt-9 flex flex-wrap items-center gap-4">
                    <button type="button" onClick={() => addToCart(product, v)} className="btn" style={{ background: accent, color: "#0b1710" }}>
                      Add {v.size} · {rs(v.price)}
                    </button>
                    <Link href={`/shop/${product.slug}`} className="group inline-flex items-center gap-2 text-sm font-bold">
                      Explore in 3D <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                    </Link>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
