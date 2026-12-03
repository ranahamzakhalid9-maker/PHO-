"use client";
/* eslint-disable @next/next/no-img-element */
/**
 * Barkat Uncle: floating shopping companion (bottom-left).
 * One character design (the owner's Barkat Uncle) in six pre-rendered poses, animated in 2.5D
 * (breathing, bob, pointer tilt, pose pops). Reacts to real cart changes, explains live totals
 * with the checkout's own delivery rates, suggests products from the live catalog and answers
 * simple questions from site data only. Hidden on checkout and admin; mute / minimise / close.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ChevronDown, MessageCircle, Minus, SendHorizonal, ShoppingBasket, Sparkles, Volume2, VolumeX, X, Calculator, Plus } from "lucide-react";
import { useCart, cartTotals } from "@/store/cart";
import { useStore } from "@/components/providers/StoreProvider";
import { useAddToCart } from "@/components/shop/useAddToCart";
import { ADDED_EVENT, type AddedDetail } from "./Barkat";
import { PRICING } from "@/data/business";
import { answer, GREETINGS, POSES, priceLine, QUICK_QUESTIONS, reaction, recommend, totalsNote, type Answer, type Pose } from "@/lib/barkat";
import { cn, productThumb, rs } from "@/lib/utils";
import type { CartLine } from "@/lib/types";

const IMG = (p: Pose) => `/images/barkat/${p}.webp`;
const PREFS = "ph-barkat";
const CLOSED = "ph-barkat-closed";
/** wrapper is 130% wide / 130% tall of the button; the gold disc is the lower 60% (69.6% wide) of it */
const DISC_MASK: React.CSSProperties = {
  maskImage: "linear-gradient(#000,#000), radial-gradient(closest-side, #000 calc(100% - 1px), transparent)",
  WebkitMaskImage: "linear-gradient(#000,#000), radial-gradient(closest-side, #000 calc(100% - 1px), transparent)",
  maskSize: "100% 70%, 69.6% 60%",
  WebkitMaskSize: "100% 70%, 69.6% 60%",
  maskPosition: "top, bottom",
  WebkitMaskPosition: "top, bottom",
  maskRepeat: "no-repeat",
  WebkitMaskRepeat: "no-repeat",
};

type Bubble = { id: number; text: string; rec?: boolean };
type Chat = { from: "you" | "uncle"; text: string; link?: Answer["link"] };
type Tab = "hisaab" | "mashwara" | "poochein";

function readPrefs(): { muted: boolean; minimized: boolean } {
  try {
    return { muted: false, minimized: false, ...JSON.parse(localStorage.getItem(PREFS) || "{}") };
  } catch {
    return { muted: false, minimized: false };
  }
}

/* tiny synthesized sounds: no audio files to download */
function useSfx(muted: boolean) {
  const ctx = useRef<AudioContext | null>(null);
  return useCallback(
    (kind: "pop" | "down" | "yay") => {
      if (muted || typeof window === "undefined") return;
      try {
        ctx.current ??= new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
        const ac = ctx.current;
        const notes = kind === "pop" ? [660, 880] : kind === "down" ? [440, 330] : [523, 659, 784, 1047];
        notes.forEach((f, i) => {
          const o = ac.createOscillator(), g = ac.createGain();
          o.type = "triangle";
          o.frequency.value = f;
          const t = ac.currentTime + i * 0.09;
          g.gain.setValueAtTime(0.0001, t);
          g.gain.exponentialRampToValueAtTime(0.08, t + 0.02);
          g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
          o.connect(g).connect(ac.destination);
          o.start(t);
          o.stop(t + 0.25);
        });
      } catch {
        /* sound is optional */
      }
    },
    [muted],
  );
}

export function BarkatBuddy() {
  const pathname = usePathname();
  const reduce = useReducedMotion();
  const { products } = useStore();
  const lines = useCart((s) => s.lines);
  const couponPercent = useCart((s) => s.couponPercent);
  const openDrawer = useCart((s) => s.openDrawer);
  const addToCart = useAddToCart();

  const [ready, setReady] = useState(false);
  const [closed, setClosed] = useState(false);
  const [muted, setMuted] = useState(false);
  const [minimized, setMinimized] = useState(false);
  const [pose, setPose] = useState<Pose>("idle");
  const [bubble, setBubble] = useState<Bubble | null>(null);
  const [panel, setPanel] = useState(false);
  const [tab, setTab] = useState<Tab>("hisaab");
  const [chat, setChat] = useState<Chat[]>([]);
  const [q, setQ] = useState("");
  const [party, setParty] = useState(0);
  const [flights, setFlights] = useState<{ id: number; image?: string; from: { x: number; y: number }; to: { x: number; y: number } }[]>([]);

  const charRef = useRef<HTMLButtonElement>(null);
  const tiltRef = useRef<HTMLDivElement>(null);
  const poseTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const bubbleTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const lastRec = useRef(0);
  const sfx = useSfx(muted);
  const stateRef = useRef({ muted, panel, pathname });
  stateRef.current = { muted, panel, pathname };

  const hiddenRoute = pathname.startsWith("/checkout") || pathname.startsWith("/admin");
  const productPage = /^\/shop\/[^/]+/.test(pathname);

  // restore preferences, preload the poses
  useEffect(() => {
    const p = readPrefs();
    setMuted(p.muted);
    setMinimized(p.minimized);
    try {
      setClosed(sessionStorage.getItem(CLOSED) === "1");
    } catch {}
    POSES.forEach((x) => {
      const i = new window.Image();
      i.src = IMG(x);
    });
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(PREFS, JSON.stringify({ muted, minimized }));
    } catch {}
  }, [muted, minimized, ready]);

  const act = useCallback((p: Pose, ms = 2600) => {
    setPose(p);
    clearTimeout(poseTimer.current);
    poseTimer.current = setTimeout(() => setPose("idle"), ms);
  }, []);
  const say = useCallback((text: string, opts: { rec?: boolean; ms?: number; force?: boolean } = {}) => {
    if (stateRef.current.muted && !opts.force) return;
    if (stateRef.current.panel) return; // the panel already shows everything
    const id = Date.now();
    setBubble({ id, text, rec: opts.rec });
    clearTimeout(bubbleTimer.current);
    bubbleTimer.current = setTimeout(() => setBubble((b) => (b?.id === id ? null : b)), opts.ms ?? (opts.rec ? 9000 : 5500));
  }, []);

  // react to real cart changes (adds, + / -, removes), wherever they happen
  useEffect(() => {
    let armed = false;
    const arm = () => setTimeout(() => (armed = true), 400);
    if (useCart.persist?.hasHydrated()) arm();
    const unHyd = useCart.persist?.onFinishHydration(arm);
    const unSub = useCart.subscribe((s, prev) => {
      if (!armed || s.lines === prev.lines) return;
      const path = stateRef.current.pathname;
      if (path.startsWith("/checkout") || path.startsWith("/order")) return; // placing an order clears the cart: not a "remove"
      const before = new Map(prev.lines.map((l) => [l.key, l]));
      const after = new Map(s.lines.map((l) => [l.key, l]));
      let ev: { kind: "add" | "inc" | "dec" | "remove" | "empty"; line?: CartLine } | null = null;
      for (const l of s.lines) {
        const b = before.get(l.key);
        if (!b) ev = { kind: "add", line: l };
        else if (l.quantity > b.quantity) ev = { kind: "inc", line: l };
        else if (l.quantity < b.quantity) ev = { kind: "dec", line: l };
      }
      for (const b of prev.lines) if (!after.has(b.key)) ev = { kind: "remove", line: b };
      if (!s.lines.length && prev.lines.length > 1) ev = { kind: "empty" };
      if (!ev) return;
      const r = reaction(ev.kind, ev.line?.baseName ?? ev.line?.name);
      act(r.pose, ev.kind === "add" ? 3000 : 2400);
      sfx(ev.kind === "add" || ev.kind === "inc" ? "pop" : "down");
      if (ev.kind === "add" || ev.kind === "inc") setParty((n) => n + 1);
      const t = cartTotals(s.lines, s.couponPercent, PRICING.delivery.standard);
      const sum = t.count ? ` Ab tak: ${rs(t.subtotal)} + delivery ${rs(t.delivery)}.` : "";
      const showRec = ev.kind === "add" && Date.now() - lastRec.current > 120000;
      if (showRec) lastRec.current = Date.now();
      say(r.text + sum, { rec: showRec });
    });
    return () => {
      unSub();
      unHyd?.();
    };
  }, [act, say, sfx]);

  // product flies from the pressed button into Barkat Uncle's hands
  useEffect(() => {
    const on = (e: Event) => {
      const d = (e as CustomEvent<AddedDetail>).detail ?? {};
      const r = charRef.current?.getBoundingClientRect();
      if (!d.from || !r || !r.width || reduce) return;
      const id = Date.now();
      setFlights((f) => [...f, { id, image: d.image, from: d.from!, to: { x: r.left + r.width / 2, y: r.top + r.height * 0.6 } }]);
      setTimeout(() => setFlights((f) => f.filter((x) => x.id !== id)), 950);
    };
    window.addEventListener(ADDED_EVENT, on);
    return () => window.removeEventListener(ADDED_EVENT, on);
  }, [reduce]);

  // greeting (once per visit) and the order-placed celebration
  useEffect(() => {
    if (!ready || closed || hiddenRoute) return;
    const onOrder = () => {
      act("celebrate", 4200);
      setParty((n) => n + 5);
      sfx("yay");
      say("Mubarak ho! Aap ka order hamein mil gaya hai. Hamari team jald hi call ya WhatsApp par confirm karegi. Shukriya!", { ms: 9000 });
    };
    window.addEventListener("ph:order-placed", onOrder);
    if (pathname.startsWith("/order/")) return () => window.removeEventListener("ph:order-placed", onOrder);
    let seen = false;
    try {
      seen = sessionStorage.getItem("ph-barkat-hi") === "1";
    } catch {}
    if (seen) return () => window.removeEventListener("ph:order-placed", onOrder);
    const t = setTimeout(() => {
      if (document.documentElement.dataset.story === "on") return; // not during the home intro
      try {
        sessionStorage.setItem("ph-barkat-hi", "1");
      } catch {}
      act("wave", 3200);
      say(GREETINGS[Math.floor(Math.random() * GREETINGS.length)]);
    }, 3500);
    return () => {
      clearTimeout(t);
      window.removeEventListener("ph:order-placed", onOrder);
    };
  }, [ready, closed, hiddenRoute, pathname, act, say, sfx]);

  // gentle 2.5D tilt toward the pointer (desktop only)
  useEffect(() => {
    if (reduce || !window.matchMedia("(pointer: fine)").matches) return;
    let raf = 0;
    const on = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const el = tiltRef.current, r = charRef.current?.getBoundingClientRect();
        if (!el || !r) return;
        const dx = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / 600));
        const dy = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / 600));
        el.style.transform = `perspective(600px) rotateY(${dx * 14}deg) rotateX(${-dy * 8}deg)`;
      });
    };
    window.addEventListener("pointermove", on, { passive: true });
    return () => {
      window.removeEventListener("pointermove", on);
      cancelAnimationFrame(raf);
    };
  }, [reduce, minimized, closed]);

  const ask = (text: string) => {
    const t = text.trim();
    if (!t) return;
    setQ("");
    setChat((c) => [...c, { from: "you", text: t }]);
    act("think", 900);
    setTimeout(() => {
      const a = answer(t, products);
      setChat((c) => [...c, { from: "uncle", text: a.text, link: a.link }]);
      act("thumbs", 1800);
    }, 650);
  };

  const close = () => {
    setPanel(false);
    setBubble(null);
    setClosed(true);
    try {
      sessionStorage.setItem(CLOSED, "1");
    } catch {}
  };

  if (!ready || closed || hiddenRoute) return null;

  const totals = cartTotals(lines, couponPercent, PRICING.delivery.standard);
  const rec = recommend(products, lines);
  const pos = cn("fixed left-3 z-[45] md:left-6 md:bottom-6", productPage ? "bottom-[92px]" : "bottom-[calc(env(safe-area-inset-bottom)+12px)]");

  const controls = (
    <div className="flex items-center gap-1">
      <button type="button" onClick={() => setMuted((m) => !m)} className="grid size-7 place-items-center rounded-full text-forest-900/70 hover:bg-forest-900/10" aria-label={muted ? "Barkat Uncle ki awaz on karein" : "Barkat Uncle ko khamosh karein"} title={muted ? "Unmute" : "Mute"}>
        {muted ? <VolumeX className="size-4" /> : <Volume2 className="size-4" />}
      </button>
      <button type="button" onClick={() => { setPanel(false); setBubble(null); setMinimized(true); }} className="grid size-7 place-items-center rounded-full text-forest-900/70 hover:bg-forest-900/10" aria-label="Chhota karein" title="Minimise">
        <Minus className="size-4" />
      </button>
      <button type="button" onClick={close} className="grid size-7 place-items-center rounded-full text-forest-900/70 hover:bg-forest-900/10" aria-label="Barkat Uncle ko band karein" title="Close">
        <X className="size-4" />
      </button>
    </div>
  );

  if (minimized)
    return (
      <div className={pos} data-story-hide>
        <button
          type="button"
          onClick={() => setMinimized(false)}
          className="group relative grid size-14 place-items-center overflow-hidden rounded-full bg-gradient-to-br from-gold-300 to-gold-500 shadow-[0_10px_30px_-8px_rgba(13,58,36,0.6)] ring-2 ring-cream-50 transition hover:scale-105"
          aria-label="Barkat Uncle ko wapas bulayein"
          title="Barkat Uncle"
        >
          <img src={IMG("idle")} alt="" className="absolute left-1/2 top-[-2px] w-[150%] max-w-none -translate-x-1/2" />
        </button>
      </div>
    );

  return (
    <>
      <div className={pos} data-story-hide>
        {/* speech bubble */}
        <AnimatePresence>
          {bubble && !panel && (
            <motion.div
              key={bubble.id}
              initial={{ opacity: 0, y: 10, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 6, scale: 0.95 }}
              transition={{ type: "spring", stiffness: 380, damping: 26 }}
              className="absolute bottom-full left-0 mb-3 w-[min(78vw,270px)] origin-bottom-left rounded-2xl rounded-bl-md bg-cream-50 p-3 text-[13px] leading-snug text-forest-950 shadow-[0_18px_40px_-14px_rgba(13,58,36,0.55)] ring-1 ring-gold-300/70"
              role="status"
              aria-live="polite"
            >
              <button type="button" onClick={() => setBubble(null)} className="absolute right-1.5 top-1.5 grid size-6 place-items-center rounded-full text-forest-900/50 hover:bg-forest-900/10" aria-label="Band karein">
                <X className="size-3.5" />
              </button>
              <p className="pr-5"><b className="text-earth-600">Barkat Uncle: </b>{bubble.text}</p>
              {bubble.rec && rec && (
                <div className="mt-2 flex items-center gap-2 rounded-xl bg-sage-100 p-2">
                  <img src={productThumb(rec.product)} alt="" className="size-11 shrink-0 rounded-lg object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-bold">{rec.product.name}</p>
                    <p className="text-[11px] text-muted">{rec.product.variants[0].size} · {rs(rec.product.variants[0].price)}</p>
                  </div>
                  <button type="button" onClick={() => addToCart(rec.product)} className="grid size-8 shrink-0 place-items-center rounded-full bg-forest-800 text-cream-50 hover:bg-forest-700" aria-label={`${rec.product.name} basket mein daalein`}>
                    <Plus className="size-4" />
                  </button>
                </div>
              )}
              <button type="button" onClick={() => { setPanel(true); setTab("hisaab"); setBubble(null); }} className="mt-2 text-[11px] font-bold text-forest-700 underline-offset-2 hover:underline">
                Poora hisaab dekhein
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* the character */}
        <div className="group relative">
          <button
            ref={charRef}
            type="button"
            onClick={() => { setPanel((p) => !p); setBubble(null); act("wave", 1600); }}
            className="relative block size-[72px] md:size-[100px]"
            aria-label="Barkat Uncle se baat karein"
            aria-expanded={panel}
          >
            <span className="absolute inset-x-1 bottom-0 top-[22%] rounded-full bg-gradient-to-b from-gold-300 via-gold-400 to-earth-500 shadow-[0_14px_34px_-10px_rgba(13,58,36,0.7)] ring-2 ring-cream-50" />
            {/* the figure rises out of the gold disc: masked to the disc below its middle, free above it */}
            <div className="absolute -inset-x-[15%] -top-[30%] bottom-0" style={DISC_MASK}>
              <div ref={tiltRef} className="absolute inset-0 transition-transform duration-300 ease-out">
                <div className={cn("absolute inset-0", !reduce && "barkat-bob")}>
                  <AnimatePresence mode="popLayout" initial={false}>
                    <motion.img
                      key={pose}
                      src={IMG(pose)}
                      alt=""
                      draggable={false}
                      initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.9, y: 6, rotate: -3 }}
                      animate={{ opacity: 1, scale: 1, y: 0, rotate: 0 }}
                      exit={{ opacity: 0, scale: 1.04 }}
                      transition={{ type: "spring", stiffness: 420, damping: 22 }}
                      className="pointer-events-none absolute bottom-0 left-[2.3%] w-[95.4%] max-w-none origin-bottom select-none"
                    />
                  </AnimatePresence>
                </div>
              </div>
            </div>
            {/* a little confetti burst for celebrations */}
            {!reduce && party > 0 && (
              <span key={party} className="pointer-events-none absolute left-1/2 top-1/3">
                {Array.from({ length: 10 }).map((_, i) => (
                  <motion.span
                    key={i}
                    className="absolute block size-1.5 rounded-sm"
                    style={{ background: ["#f4bf3f", "#86bd72", "#d9733d", "#fffaf0"][i % 4] }}
                    initial={{ x: 0, y: 0, opacity: 1, rotate: 0 }}
                    animate={{ x: Math.cos((i / 10) * Math.PI * 2) * 52, y: Math.sin((i / 10) * Math.PI * 2) * 46 - 20, opacity: 0, rotate: 200 }}
                    transition={{ duration: 0.9, ease: "easeOut" }}
                  />
                ))}
              </span>
            )}
          </button>
          {/* quick controls: always on touch screens, on hover/focus with a mouse */}
          <div className="absolute -right-2 top-[18%] flex flex-col gap-1 transition-opacity md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100">
            <button type="button" onClick={() => setMuted((m) => !m)} className="grid size-6 place-items-center rounded-full bg-cream-50 text-forest-900 shadow ring-1 ring-forest-900/10" aria-label={muted ? "Awaz on" : "Mute"} title={muted ? "Unmute" : "Mute"}>
              {muted ? <VolumeX className="size-3" /> : <Volume2 className="size-3" />}
            </button>
            <button type="button" onClick={() => { setPanel(false); setBubble(null); setMinimized(true); }} className="grid size-6 place-items-center rounded-full bg-cream-50 text-forest-900 shadow ring-1 ring-forest-900/10" aria-label="Chhota karein" title="Minimise">
              <Minus className="size-3" />
            </button>
          </div>
        </div>
      </div>

      {/* panel */}
      <AnimatePresence>
        {panel && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ type: "spring", stiffness: 360, damping: 30 }}
            className={cn(
              "fixed left-3 z-[46] flex w-[min(calc(100vw-24px),360px)] origin-bottom-left flex-col overflow-hidden rounded-3xl bg-cream-50 shadow-[0_30px_80px_-20px_rgba(13,58,36,0.6)] ring-1 ring-gold-300/70 md:left-6",
              productPage ? "bottom-[176px] max-h-[min(560px,calc(100svh-276px))] md:bottom-[136px] md:max-h-[min(560px,calc(100svh-240px))]" : "bottom-[96px] max-h-[min(560px,calc(100svh-192px))] md:bottom-[136px] md:max-h-[min(560px,calc(100svh-240px))]",
            )}
            role="dialog"
            aria-label="Barkat Uncle"
          >
            <div className="flex items-center gap-2 border-b border-forest-900/10 bg-gradient-to-r from-gold-100 to-cream-50 px-3 py-2">
              <img src={IMG("idle")} alt="" className="size-10 rounded-full bg-gold-300 object-cover object-top" />
              <div className="min-w-0 flex-1">
                <p className="font-display text-lg leading-none text-forest-900">Barkat Uncle</p>
                <p className="text-[11px] text-muted">Aap ka shopping saathi</p>
              </div>
              {controls}
              <button type="button" onClick={() => setPanel(false)} className="grid size-7 place-items-center rounded-full text-forest-900/70 hover:bg-forest-900/10" aria-label="Panel band karein">
                <ChevronDown className="size-4" />
              </button>
            </div>
            <div className="flex gap-1 border-b border-forest-900/10 p-1.5" role="tablist">
              {([["hisaab", "Hisaab", Calculator], ["mashwara", "Mashwara", Sparkles], ["poochein", "Poochein", MessageCircle]] as const).map(([k, label, Icon]) => (
                <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={cn("flex flex-1 items-center justify-center gap-1.5 rounded-full py-1.5 text-xs font-bold transition", tab === k ? "bg-forest-800 text-cream-50" : "text-forest-900/70 hover:bg-forest-900/5")}>
                  <Icon className="size-3.5" />{label}
                </button>
              ))}
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-3 text-sm" data-lenis-prevent>
              {tab === "hisaab" && (
                <div>
                  {lines.length === 0 ? (
                    <p className="rounded-2xl bg-sage-100 p-3 text-forest-900">{totalsNote(totals)}</p>
                  ) : (
                    <>
                      <ul className="divide-y divide-forest-900/10">
                        {lines.map((l) => (
                          <li key={l.key} className="flex items-center gap-2 py-2">
                            <img src={l.image} alt="" className="size-10 shrink-0 rounded-lg object-cover" />
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-xs font-bold">{l.baseName ?? l.name}</p>
                              <p className="text-[11px] text-muted">{l.size} · {l.quantity} × {rs(l.price)}</p>
                            </div>
                            <b className="text-xs">{rs(l.price * l.quantity)}</b>
                          </li>
                        ))}
                      </ul>
                      <dl className="mt-2 space-y-1 rounded-2xl bg-gold-100/70 p-3 text-xs">
                        <div className="flex justify-between"><dt>Saaman ({totals.count})</dt><dd className="font-bold">{rs(totals.subtotal)}</dd></div>
                        <div className="flex justify-between"><dt>Standard delivery</dt><dd className="font-bold">{rs(totals.delivery)}</dd></div>
                        {totals.discount > 0 && <div className="flex justify-between text-forest-700"><dt>Coupon discount</dt><dd className="font-bold">−{rs(totals.discount)}</dd></div>}
                        <div className="flex justify-between border-t border-forest-900/10 pt-1.5 text-sm"><dt className="font-bold">Andaazan total</dt><dd className="font-bold">{rs(totals.total)}</dd></div>
                      </dl>
                      <p className="mt-2 text-[11px] leading-relaxed text-muted">
                        Delivery ka kharcha checkout par aap ki choice se lagta hai: Standard {rs(PRICING.delivery.standard)} ({PRICING.deliveryLabels.standard.eta}) ya Express {rs(PRICING.delivery.express)} ({PRICING.deliveryLabels.express.eta}). Delivery sirf {PRICING.cities.join(" aur ")} mein. Final rakam checkout par dikhegi.
                      </p>
                      <div className="mt-3 flex gap-2">
                        <button type="button" onClick={() => { setPanel(false); openDrawer(true); }} className="btn btn-ghost flex-1 justify-center py-2 text-xs"><ShoppingBasket className="size-4" />Basket</button>
                        <Link href="/checkout" onClick={() => setPanel(false)} className="btn btn-primary flex-1 justify-center py-2 text-xs">Checkout</Link>
                      </div>
                    </>
                  )}
                </div>
              )}

              {tab === "mashwara" && (
                <div>
                  {rec ? (
                    <div className="rounded-2xl bg-sage-100 p-3">
                      <p className="text-forest-900">{rec.why}</p>
                      <div className="mt-3 flex items-center gap-3">
                        <img src={productThumb(rec.product)} alt="" className="size-16 shrink-0 rounded-xl object-cover" />
                        <div className="min-w-0 flex-1">
                          <Link href={`/shop/${rec.product.slug}`} onClick={() => setPanel(false)} className="font-bold leading-tight hover:underline">{rec.product.name}</Link>
                          <p className="mt-0.5 text-[11px] text-muted">{priceLine(rec.product)}</p>
                        </div>
                      </div>
                      <button type="button" onClick={() => addToCart(rec.product)} className="btn btn-primary mt-3 w-full justify-center py-2 text-xs">
                        <Plus className="size-4" />{rec.product.variants[0].size} basket mein daalein ({rs(rec.product.variants[0].price)})
                      </button>
                    </div>
                  ) : (
                    <p className="rounded-2xl bg-sage-100 p-3">Wah! Aap ke basket mein hamari har cheez mojood hai. Barkat hi barkat!</p>
                  )}
                  <Link href="/shop" onClick={() => setPanel(false)} className="mt-3 block text-center text-xs font-bold text-forest-700 hover:underline">Saare products dekhein</Link>
                </div>
              )}

              {tab === "poochein" && (
                <div className="flex flex-col gap-2">
                  {chat.length === 0 && <p className="rounded-2xl bg-sage-100 p-3">Poochiye beta! Delivery, qeemat, payment ya kisi product ke baare mein. Jo mujhe pakka maloom hai wahi bataunga.</p>}
                  {chat.map((m, i) => (
                    <div key={i} className={cn("max-w-[88%] whitespace-pre-line rounded-2xl px-3 py-2 text-[13px]", m.from === "you" ? "self-end rounded-br-md bg-forest-800 text-cream-50" : "self-start rounded-bl-md bg-gold-100 text-forest-950")}>
                      {m.text}
                      {m.link && (
                        m.link.external ? (
                          <a href={m.link.href} target="_blank" rel="noopener noreferrer" className="mt-1 block text-xs font-bold text-forest-700 underline">{m.link.label}</a>
                        ) : (
                          <Link href={m.link.href} onClick={() => setPanel(false)} className="mt-1 block text-xs font-bold text-forest-700 underline">{m.link.label}</Link>
                        )
                      )}
                    </div>
                  ))}
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {QUICK_QUESTIONS.map((x) => (
                      <button key={x} type="button" onClick={() => ask(x)} className="rounded-full border border-forest-900/15 px-2.5 py-1 text-[11px] font-semibold hover:bg-forest-900/5">{x}</button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {tab === "poochein" && (
              <form onSubmit={(e) => { e.preventDefault(); ask(q); }} className="flex items-center gap-2 border-t border-forest-900/10 p-2">
                <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Apna sawal likhein…" className="min-w-0 flex-1 rounded-full border border-forest-900/15 bg-white px-3 py-2 text-base outline-none focus:border-forest-700 md:text-sm" aria-label="Barkat Uncle se sawal" />
                <button type="submit" className="grid size-9 place-items-center rounded-full bg-forest-800 text-cream-50 hover:bg-forest-700" aria-label="Bhejein"><SendHorizonal className="size-4" /></button>
              </form>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* flying products */}
      {typeof document !== "undefined" &&
        createPortal(
          <>
            {flights.map((f) => (
              <motion.img
                key={f.id}
                src={f.image}
                alt=""
                className="pointer-events-none fixed left-0 top-0 z-[70] size-12 rounded-xl object-cover shadow-xl ring-2 ring-cream-50"
                initial={{ x: f.from.x - 24, y: f.from.y - 24, scale: 0.6, opacity: 0 }}
                animate={{ x: [f.from.x - 24, (f.from.x + f.to.x) / 2 - 24, f.to.x - 24], y: [f.from.y - 24, Math.min(f.from.y, f.to.y) - 140, f.to.y - 24], scale: [0.6, 1.1, 0.35], opacity: [0, 1, 0.9] }}
                transition={{ duration: 0.85, ease: "easeInOut" }}
              />
            ))}
          </>,
          document.body,
        )}
    </>
  );
}
