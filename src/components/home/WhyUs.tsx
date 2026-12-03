"use client";
import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { motion } from "motion/react";
import { Wheat, ShieldCheck, Package, Truck, Sprout, Factory } from "lucide-react";
import SpotlightCard from "@/components/reactbits/SpotlightCard";
import { PROCESS, VALUES } from "@/data/business";
import { useStore } from "@/components/providers/StoreProvider";
import { SectionHeading } from "./SectionHeading";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const VALUE_ICONS = [Wheat, ShieldCheck, Factory];
const PROCESS_ICONS = [Sprout, Wheat, Package, Truck];

function Counter({ to, suffix = "" }: { to: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useGSAP(() => {
    const el = ref.current!;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      el.textContent = `${to}${suffix}`;
      return;
    }
    const o = { v: 0 };
    gsap.to(o, { v: to, duration: 1.6, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 90%", once: true }, onUpdate: () => (el.textContent = `${Math.round(o.v)}${suffix}`) });
  });
  return <span ref={ref}>0{suffix}</span>;
}

export function WhyUs() {
  const { products } = useStore();
  const root = useRef<HTMLElement>(null);
  const flourCount = products.filter((p) => p.categorySlug === "flour").length;
  const gheeCount = products.filter((p) => p.categorySlug === "ghee").length;
  const variantCount = products.reduce((a, p) => a + p.variants.length, 0);

  useGSAP(
    () => {
      gsap.fromTo("[data-process-line]", { scaleY: 0 }, { scaleY: 1, ease: "none", scrollTrigger: { trigger: "[data-process]", start: "top 70%", end: "bottom 60%", scrub: true } });
    },
    { scope: root },
  );

  // Facts derived from the live catalog & published business info only — no invented metrics.
  const facts = [
    { n: flourCount, s: "", label: "Chakki flour varieties" },
    { n: gheeCount, s: "", label: "Pure Desi Ghee" },
    { n: variantCount, s: "", label: "Pack sizes available" },
    { n: 2, s: "", label: "Cities served — Islamabad & Rawalpindi" },
  ];

  return (
    <section ref={root} className="relative overflow-hidden bg-gradient-to-br from-forest-950 via-forest-900 to-forest-800 py-24 text-cream-50 md:py-36" aria-labelledby="why-title">
      <div className="pointer-events-none absolute -left-40 top-20 size-[520px] rounded-full bg-sage-500/30 blur-[140px]" />
      <div className="container-x relative">
        <SectionHeading id="why-title" light eyebrow="Why Families Trust Pure Harvest" title="Honest food, milled with patience." kicker="We started with a simple mission: bringing authentic, unadulterated staple food back to Pakistani dining tables." />

        <div className="mt-16 grid grid-cols-1 gap-5 md:grid-cols-3">
          {VALUES.map((v, i) => {
            const Icon = VALUE_ICONS[i];
            return (
              <motion.div key={v.title} initial={{ opacity: 0, y: 50 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8, delay: i * 0.12, ease: [0.16, 1, 0.3, 1] }}>
                <SpotlightCard theme="dark" spotlightColor="rgba(217, 184, 103, 0.28)" className="h-full !rounded-[28px] !border-white/10 !bg-forest-900/70 p-8">
                  <span className="grid size-14 place-items-center rounded-2xl bg-gold-400/15 text-gold-300"><Icon className="size-7" /></span>
                  <h3 className="mt-8 font-display text-3xl">{v.title}</h3>
                  <p className="mt-4 text-sm leading-relaxed text-cream-50/70">{v.body}</p>
                </SpotlightCard>
              </motion.div>
            );
          })}
        </div>

        <dl className="mt-20 grid grid-cols-2 gap-px overflow-hidden rounded-[28px] border border-white/10 bg-white/10 md:grid-cols-4">
          {facts.map((f) => (
            <div key={f.label} className="bg-forest-900 p-6 md:p-8">
              <dt className="order-2 mt-2 text-xs font-semibold uppercase tracking-[0.14em] text-cream-50/55">{f.label}</dt>
              <dd className="font-display text-6xl text-gold-300 md:text-7xl"><Counter to={f.n} suffix={f.s} /></dd>
            </div>
          ))}
        </dl>

        <div className="mt-24 grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="eyebrow text-gold-300">Simple & Transparent</p>
            <h3 className="mt-4 font-display text-4xl leading-tight md:text-5xl">How It Works: Farm to Your Kitchen</h3>
          </div>
          <ol data-process className="relative space-y-10 lg:col-span-7 lg:col-start-6">
            <span aria-hidden className="absolute left-[27px] top-2 h-[calc(100%-1rem)] w-px bg-white/10" />
            <span data-process-line aria-hidden className="absolute left-[27px] top-2 h-[calc(100%-1rem)] w-px origin-top bg-gold-400" />
            {PROCESS.map((s, i) => {
              const Icon = PROCESS_ICONS[i];
              return (
                <motion.li key={s.title} className="relative flex gap-6" initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-60px" }} transition={{ duration: 0.7, delay: 0.1 }}>
                  <span className="relative z-10 grid size-14 shrink-0 place-items-center rounded-full border border-gold-400/40 bg-forest-950 text-gold-300"><Icon className="size-6" /></span>
                  <div className="pt-2">
                    <p className="text-xs font-bold text-gold-400/80">Step 0{i + 1}</p>
                    <h4 className="mt-1 font-display text-2xl">{s.title}</h4>
                    <p className="mt-2 max-w-md text-sm leading-relaxed text-cream-50/70">{s.body}</p>
                  </div>
                </motion.li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
