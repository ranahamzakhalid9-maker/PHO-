"use client";
/**
 * Scroll-driven cinematic intro: "From organic farm to your home".
 * The section is tall; a full-screen 3D canvas stays pinned (sticky) while scroll progress drives the camera.
 * When the sequence ends the regular storefront continues with normal scrolling.
 */
import dynamic from "next/dynamic";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ChevronDown, FastForward } from "lucide-react";
import { getLenis } from "@/components/providers/SmoothScroll";
import type { Progress } from "./StoryScene";

gsap.registerPlugin(ScrollTrigger);

const StoryScene = dynamic(() => import("./StoryScene"), { ssr: false });

const CAPTIONS: { from: number; to: number; k: string; t: string }[] = [
  { from: 0.0, to: 0.13, k: "Chapter 1 · The farm", t: "Sunrise over the wheat fields" },
  { from: 0.15, to: 0.31, k: "Chapter 2 · The harvest", t: "Golden grains, ripened by the sun" },
  { from: 0.35, to: 0.53, k: "Chapter 3 · The chakki", t: "Stone on stone, turning slow" },
  { from: 0.56, to: 0.71, k: "Chapter 4 · Fresh atta", t: "Soft, fresh flour, the way it should be" },
  { from: 0.74, to: 0.86, k: "Chapter 5 · Our range", t: "Five atta blends and pure desi ghee" },
];

const FALLBACK = [
  "/images/lifestyle/wheat-field-sunrise.webp",
  "/images/lifestyle/wheat-grains.webp",
  "/images/lifestyle/flour-sieve.webp",
  "/images/lifestyle/roti-thali.webp",
];

const fade = (p: number, a: number, b: number, edge = 0.025) =>
  Math.min(1, Math.max(0, Math.min((p - a) / edge, (b - p) / edge)));

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

export function StoryIntro() {
  const section = useRef<HTMLElement>(null);
  const prog = useRef<Progress>({ value: 0 }).current;
  const caps = useRef<(HTMLDivElement | null)[]>([]);
  const brand = useRef<HTMLDivElement>(null);
  const hint = useRef<HTMLDivElement>(null);
  const veil = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const photos = useRef<(HTMLDivElement | null)[]>([]);
  const [mode, setMode] = useState<"pending" | "off" | "3d" | "photos">("pending");
  const [lite, setLite] = useState(false);
  const [inView, setInView] = useState(true);
  const [ready, setReady] = useState(false);

  // decide what this device gets
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return setMode("off");
    const small = window.matchMedia("(max-width: 767px)").matches;
    const weak = (navigator.hardwareConcurrency || 8) <= 4;
    setLite(small || weak);
    setMode(hasWebGL() ? "3d" : "photos");
  }, []);

  // scroll → progress, captions, brand reveal; hide the site chrome while the story plays
  useEffect(() => {
    if (mode === "pending" || mode === "off" || !section.current) return;
    const root = document.documentElement;
    const apply = (p: number) => {
      prog.value = p;
      CAPTIONS.forEach((c, i) => {
        const el = caps.current[i];
        if (!el) return;
        const o = fade(p, c.from, c.to);
        el.style.opacity = String(o);
        el.style.transform = `translateY(${(1 - o) * 18}px)`;
      });
      if (brand.current) {
        const o = Math.min(1, Math.max(0, (p - 0.86) / 0.05));
        brand.current.style.opacity = String(o);
        brand.current.style.transform = `scale(${0.94 + o * 0.06})`;
      }
      if (hint.current) hint.current.style.opacity = String(Math.max(0, 1 - p / 0.03));
      if (veil.current) veil.current.style.opacity = String(Math.min(1, Math.max(0, (p - 0.965) / 0.035)));
      if (bar.current) bar.current.style.transform = `scaleX(${p})`;
      photos.current.forEach((el, i) => {
        if (el) el.style.opacity = String(i === 0 ? 1 : Math.min(1, Math.max(0, (p - i * 0.22) / 0.06)));
      });
      root.dataset.story = p < 0.985 ? "on" : "done";
    };
    const st = ScrollTrigger.create({
      trigger: section.current,
      start: "top top",
      end: "bottom bottom",
      scrub: true,
      onUpdate: (self) => apply(self.progress),
      onLeave: () => (root.dataset.story = "done"),
      onEnterBack: (self) => apply(self.progress),
      onLeaveBack: () => apply(0),
    });
    apply(st.progress);
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin: "100px" });
    io.observe(section.current);
    return () => {
      st.kill();
      io.disconnect();
      delete root.dataset.story;
    };
  }, [mode, prog]);

  const skip = () => {
    const el = section.current;
    if (!el) return;
    const top = el.offsetTop + el.offsetHeight - window.innerHeight * 0.02;
    const lenis = getLenis();
    if (lenis) lenis.scrollTo(top, { immediate: true });
    else window.scrollTo({ top, behavior: "auto" });
  };

  if (mode === "off") return null;

  return (
    <section
      ref={section}
      aria-label="Our story: from the farm to your home"
      className="relative bg-forest-950"
      style={{ height: mode === "pending" ? "100svh" : lite || mode === "photos" ? "520svh" : "720svh" }}
    >
      <div className="sticky top-0 h-svh w-full overflow-hidden">
        {/* 3D world */}
        {mode === "3d" && (
          <div className="absolute inset-0">
            <StoryScene prog={prog} lite={lite} active={inView} onReady={() => setReady(true)} />
          </div>
        )}
        {/* no-WebGL fallback: photo crossfade */}
        {mode === "photos" &&
          FALLBACK.map((src, i) => (
            <div key={src} ref={(el) => { photos.current[i] = el; }} className="absolute inset-0" style={{ opacity: i === 0 ? 1 : 0 }}>
              <Image src={src} alt="" fill sizes="100vw" className="object-cover" priority={i === 0} />
            </div>
          ))}

        {/* loading cover */}
        <div
          className="pointer-events-none absolute inset-0 grid place-items-center bg-forest-950 transition-opacity duration-1000"
          style={{ opacity: mode === "3d" && !ready ? 1 : 0 }}
        >
          <div className="flex flex-col items-center gap-4 text-cream-50">
            <div className="relative h-16 w-28">
              <Image src="/images/brand/logo.webp" alt="" fill sizes="112px" className="object-contain" />
            </div>
            <span className="text-xs font-semibold uppercase tracking-[0.3em] text-gold-300">Loading the farm…</span>
          </div>
        </div>

        {/* cinematic vignette + letterbox gradient */}
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_55%,rgba(7,42,26,0.55))]" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-forest-950/80 to-transparent" />

        {/* chapter captions */}
        {CAPTIONS.map((c, i) => (
          <div
            key={c.k}
            ref={(el) => { caps.current[i] = el; }}
            className="pointer-events-none absolute inset-x-0 bottom-[12%] px-6 text-center md:bottom-[10%]"
            style={{ opacity: 0 }}
          >
            <p className="text-[11px] font-bold uppercase tracking-[0.32em] text-gold-300 md:text-xs">{c.k}</p>
            <p className="mx-auto mt-2 max-w-3xl font-display text-3xl leading-tight text-cream-50 [text-shadow:0_4px_30px_rgba(0,0,0,0.45)] md:text-5xl">{c.t}</p>
          </div>
        ))}

        {/* brand reveal */}
        <div ref={brand} className="pointer-events-none absolute inset-x-0 top-0 flex flex-col items-center bg-gradient-to-b from-forest-950/90 via-forest-950/55 to-transparent px-5 pb-24 pt-8 text-center md:pt-10" style={{ opacity: 0 }}>
          <div className="relative h-14 w-28 md:h-20 md:w-40">
            <Image src="/images/brand/logo.webp" alt="" fill sizes="160px" className="object-contain drop-shadow-[0_6px_24px_rgba(0,0,0,0.4)]" />
          </div>
          <h2 className="mt-3 font-display text-2xl tracking-[0.14em] text-cream-50 md:text-5xl">PURE HARVEST ORGANICS</h2>
          <p className="mt-2 font-script text-2xl text-gold-300 md:text-4xl">Nature&apos;s Goodness. Delivered to Your Home.</p>
          <p className="mt-3 text-[11px] font-bold uppercase tracking-[0.35em] text-cream-100/85 md:text-sm">Pure • Premium • Naturally Better</p>
        </div>

        {/* scroll hint */}
        <div ref={hint} className="pointer-events-none absolute inset-x-0 top-[30%] flex flex-col items-center px-6 text-center text-cream-50">
          <p className="text-[11px] font-bold uppercase tracking-[0.35em] text-gold-300 md:text-xs">Pure Harvest Organics presents</p>
          <p className="mt-3 font-display text-4xl leading-tight [text-shadow:0_4px_30px_rgba(0,0,0,0.4)] md:text-6xl">From our farm to your home</p>
          <p className="mt-6 flex items-center gap-2 text-sm font-semibold text-cream-100/90">
            Scroll to begin <ChevronDown className="size-4 animate-bounce" />
          </p>
        </div>

        {/* progress + skip */}
        <div className="absolute inset-x-0 bottom-0 h-1 bg-cream-50/10">
          <div ref={bar} className="h-full origin-left bg-gradient-to-r from-gold-400 to-gold-300" style={{ transform: "scaleX(0)" }} />
        </div>
        <button
          type="button"
          onClick={skip}
          className="absolute right-4 top-4 z-10 inline-flex items-center gap-1.5 rounded-full border border-cream-50/25 bg-forest-950/50 px-4 py-2 text-xs font-bold text-cream-50 backdrop-blur-md transition hover:bg-forest-950/80 md:right-6 md:top-6 md:text-sm"
        >
          Skip intro <FastForward className="size-3.5" />
        </button>

        {/* hand-off to the storefront */}
        <div ref={veil} className="pointer-events-none absolute inset-0 bg-cream-50" style={{ opacity: 0 }} />
      </div>
    </section>
  );
}
