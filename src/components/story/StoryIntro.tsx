"use client";
/**
 * Scroll-driven cinematic intro: "From our farm to your home".
 * Footage: the owner's AI-generated film (field → wheat → stone chakki → fresh atta), exported as an
 * image sequence so it can be scrubbed frame-accurately with the scroll (forwards and backwards).
 * The product reveal uses the real catalog photos, never generated packaging.
 */
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { barkatMoment } from "@/components/layout/Barkat";
import { ChevronDown, FastForward } from "lucide-react";
import { getLenis } from "@/components/providers/SmoothScroll";
import { useStore } from "@/components/providers/StoreProvider";
import { productThumb } from "@/lib/utils";

gsap.registerPlugin(ScrollTrigger);

const FRAMES = 120;
const src = (i: number) => `/story/f/${String(i + 1).padStart(3, "0")}.webp`;
/** share of the scroll spent on the footage; the rest is the brand + product reveal */
const VIDEO_END = 0.68;

const CAPTIONS = [
  { from: 0.02, to: 0.19, k: "Chapter 1 · The farm", t: "Sunrise over the wheat fields" },
  { from: 0.21, to: 0.36, k: "Chapter 2 · The harvest", t: "Golden grains, ripened by the sun" },
  { from: 0.38, to: 0.51, k: "Chapter 3 · The chakki", t: "Stone on stone, ground slow" },
  { from: 0.53, to: 0.66, k: "Chapter 4 · Fresh atta", t: "Soft, fresh flour, the way it should be" },
];

const clamp = (x: number) => Math.min(1, Math.max(0, x));
const fade = (p: number, a: number, b: number, edge = 0.02) => clamp(Math.min((p - a) / edge, (b - p) / edge));

export function StoryIntro() {
  const { products } = useStore();
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const caps = useRef<(HTMLDivElement | null)[]>([]);
  const reveal = useRef<HTMLDivElement>(null);
  const cards = useRef<(HTMLDivElement | null)[]>([]);
  const hint = useRef<HTMLDivElement>(null);
  const veil = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<"pending" | "off" | "on">("pending");
  const [small, setSmall] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return setMode("off");
    setSmall(window.matchMedia("(max-width: 767px)").matches);
    setMode("on");
  }, []);

  useEffect(() => {
    if (mode !== "on" || !section.current || !canvas.current) return;
    const root = document.documentElement;
    const cv = canvas.current;
    const ctx = cv.getContext("2d")!;
    // phones load every second frame (half the data, still smooth while scrolling)
    const step = small ? 2 : 1;
    const imgs: (HTMLImageElement | undefined)[] = new Array(FRAMES);
    let want = 0;
    let shown = -1;
    let alive = true;

    const nearestLoaded = (i: number) => {
      for (let d = 0; d < FRAMES; d++) {
        for (const j of [i - d, i + d]) {
          const im = j >= 0 && j < FRAMES ? imgs[j] : undefined;
          if (im && im.complete && im.naturalWidth) return j;
        }
      }
      return -1;
    };
    const draw = (force = false) => {
      const j = nearestLoaded(want);
      if (j < 0 || (j === shown && !force)) return;
      const im = imgs[j]!;
      const W = cv.width, H = cv.height;
      const s = Math.max(W / im.naturalWidth, H / im.naturalHeight);
      const w = im.naturalWidth * s, h = im.naturalHeight * s;
      ctx.drawImage(im, (W - w) / 2, (H - h) / 2, w, h);
      shown = j;
    };
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = Math.round(cv.clientWidth * dpr);
      cv.height = Math.round(cv.clientHeight * dpr);
      draw(true);
    };
    const load = (i: number) =>
      new Promise<void>((res) => {
        const im = new window.Image();
        im.decoding = "async";
        im.onload = im.onerror = () => {
          if (alive && Math.abs(i - want) <= step * 2) draw();
          res();
        };
        im.src = src(i);
        imgs[i] = im;
      });
    // first frame straight away, then the rest in order, a few at a time
    (async () => {
      await load(0);
      if (!alive) return;
      resize();
      const order: number[] = [];
      for (let i = step; i < FRAMES; i += step) order.push(i);
      if (order[order.length - 1] !== FRAMES - 1) order.push(FRAMES - 1);
      for (let k = 0; k < order.length && alive; k += 6) await Promise.all(order.slice(k, k + 6).map(load));
    })();

    let revealed = false;
    const apply = (p: number) => {
      want = Math.round(clamp(p / VIDEO_END) * (FRAMES - 1));
      if (step === 2 && want % 2 && want !== FRAMES - 1) want -= 1;
      draw();
      CAPTIONS.forEach((c, i) => {
        const el = caps.current[i];
        if (!el) return;
        const o = fade(p, c.from, c.to);
        el.style.opacity = String(o);
        el.style.transform = `translateY(${(1 - o) * 16}px)`;
      });
      const r = clamp((p - VIDEO_END) / 0.07);
      cv.style.filter = r > 0 ? `blur(${r * 6}px) brightness(${1 - r * 0.45})` : "";
      cv.style.transform = `scale(${1 + r * 0.06})`;
      if (r > 0.6 && !revealed) {
        revealed = true;
        barkatMoment("surprise"); // the product reveal: Barkat Chacha's surprise line (he decides if it's fresh)
      }
      if (reveal.current) {
        reveal.current.style.opacity = String(r);
        reveal.current.style.visibility = r > 0 ? "visible" : "hidden";
      }
      cards.current.forEach((el, i) => {
        if (!el) return;
        const k = clamp((p - (VIDEO_END + 0.05 + i * 0.022)) / 0.06);
        el.style.opacity = String(k);
        el.style.transform = `translateY(${(1 - k) * 40}px) scale(${0.9 + k * 0.1})`;
      });
      if (hint.current) hint.current.style.opacity = String(clamp(1 - p / 0.025));
      if (veil.current) veil.current.style.opacity = String(clamp((p - 0.965) / 0.035));
      if (bar.current) bar.current.style.transform = `scaleX(${p})`;
      root.dataset.story = p < 0.985 ? "on" : "done";
    };

    const st = ScrollTrigger.create({
      trigger: section.current,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => apply(self.progress),
      onLeave: () => (root.dataset.story = "done"),
      onLeaveBack: () => apply(0),
    });
    apply(st.progress);
    const ro = new ResizeObserver(resize);
    ro.observe(cv);
    return () => {
      alive = false;
      st.kill();
      ro.disconnect();
      delete root.dataset.story;
    };
  }, [mode, small]);

  const skip = () => {
    const el = section.current;
    if (!el) return;
    const top = el.offsetTop + el.offsetHeight;
    const lenis = getLenis();
    if (lenis) lenis.scrollTo(top, { immediate: true });
    else window.scrollTo({ top, behavior: "auto" });
  };

  if (mode === "off") return null;

  // the six products, straight from the live catalog (ghee last, in the middle of the line-up on desktop)
  const lineup = [...products].sort((a, b) => Number(a.slug.includes("ghee")) - Number(b.slug.includes("ghee"))).slice(0, 6);

  return (
    <section
      ref={section}
      aria-label="Our story: from the farm to your home"
      className="relative bg-forest-950"
      style={{ height: mode === "pending" ? "100svh" : small ? "420svh" : "520svh" }}
    >
      <div className="sticky top-0 h-svh w-full overflow-hidden">
        {/* poster under the canvas so something shows before the first frame decodes */}
        <Image src="/story/f/001.webp" alt="" fill priority sizes="100vw" className="object-cover" />
        <canvas ref={canvas} className="absolute inset-0 size-full will-change-transform" aria-hidden />

        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_55%,rgba(7,42,26,0.55))]" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-forest-950/85 to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-1/4 bg-gradient-to-b from-forest-950/50 to-transparent" />

        {/* chapter captions */}
        {CAPTIONS.map((c, i) => (
          <div key={c.k} ref={(el) => { caps.current[i] = el; }} className="pointer-events-none absolute inset-x-0 bottom-[12%] px-6 text-center md:bottom-[10%]" style={{ opacity: 0 }}>
            <p className="text-[11px] font-bold uppercase tracking-[0.32em] text-gold-300 md:text-xs">{c.k}</p>
            <p className="mx-auto mt-2 max-w-3xl font-display text-3xl leading-tight text-cream-50 [text-shadow:0_4px_30px_rgba(0,0,0,0.5)] md:text-5xl">{c.t}</p>
          </div>
        ))}

        {/* brand + real products */}
        <div ref={reveal} className="absolute inset-0 flex flex-col items-center justify-center bg-forest-950/35 px-4 pb-10 pt-16 text-center" style={{ opacity: 0, visibility: "hidden" }}>
          <div className="rounded-full bg-cream-50/95 px-5 py-1.5 shadow-[0_10px_40px_-10px_rgba(0,0,0,0.6)] ring-1 ring-gold-300/70">
            <div className="relative h-11 w-24 md:h-14 md:w-32">
              <Image src="/images/brand/logo.webp" alt="Pure Harvest Organics" fill sizes="128px" className="object-contain" />
            </div>
          </div>
          <h2 className="mt-3 font-display text-[1.7rem] leading-tight tracking-[0.12em] text-cream-50 [text-shadow:0_4px_30px_rgba(0,0,0,0.5)] md:text-6xl">PURE HARVEST ORGANICS</h2>
          <p className="mt-2 font-script text-2xl text-gold-300 md:text-4xl">Nature&apos;s Goodness. Delivered to Your Home.</p>
          <p className="mt-3 text-[10px] font-bold uppercase tracking-[0.35em] text-cream-100/90 md:text-sm">Pure • Premium • Naturally Better</p>

          <div className="mt-6 grid w-full max-w-5xl grid-cols-3 gap-2.5 md:mt-10 md:grid-cols-6 md:gap-4">
            {lineup.map((p, i) => (
              <div key={p.id} ref={(el) => { cards.current[i] = el; }} style={{ opacity: 0 }}>
                <Link href={`/shop/${p.slug}`} className="group block overflow-hidden rounded-2xl bg-cream-50 p-1.5 shadow-[0_20px_50px_-20px_rgba(0,0,0,0.7)] ring-1 ring-gold-300/60 transition hover:-translate-y-1 hover:ring-gold-400">
                  <div className="relative aspect-[4/5] overflow-hidden rounded-xl">
                    <Image src={productThumb(p)} alt={p.name} fill sizes="(max-width:768px) 33vw, 160px" className="object-cover transition duration-500 group-hover:scale-105" />
                  </div>
                  <p className="line-clamp-2 px-1 pb-1 pt-1.5 text-[10px] font-bold leading-tight text-forest-900 md:text-xs">{p.name}</p>
                </Link>
              </div>
            ))}
          </div>
        </div>

        {/* scroll hint */}
        <div ref={hint} className="pointer-events-none absolute inset-x-0 top-[28%] flex flex-col items-center px-6 text-center text-cream-50">
          <p className="text-[11px] font-bold uppercase tracking-[0.35em] text-gold-300 md:text-xs">Pure Harvest Organics presents</p>
          <p className="mt-3 font-display text-4xl leading-tight [text-shadow:0_4px_30px_rgba(0,0,0,0.5)] md:text-6xl">From our farm to your home</p>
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

        <div ref={veil} className="pointer-events-none absolute inset-0 bg-cream-50" style={{ opacity: 0 }} />
      </div>
    </section>
  );
}
