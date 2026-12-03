"use client";
/* eslint-disable @next/next/no-img-element */
/**
 * Barkat Chacha: floating shopping companion (bottom-right).
 * One character design (the owner's Barkat Chacha) in six pre-rendered expressions (smiling, waving, happy,
 * thinking, surprised, celebrating), animated in 2.5D. It is NOT a rigged 3D model and has no true lip-sync:
 * while the optional browser voice speaks he does a talking bounce.
 *
 * Data: reads the real cart (`useCart`, `cartTotals`), the live catalog (`useStore`) and the product page's
 * current selection (`useViewing`). It never keeps its own cart or prices. Hidden on checkout and admin;
 * mute / minimise / close; Roman Urdu or English.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Calculator, ChevronDown, Languages, Lightbulb, MessageCircle, Minus, Plus, SendHorizonal, ShoppingBasket, Sparkles, Trash2, Volume2, VolumeX, X } from "lucide-react";
import { useCart, cartTotals } from "@/store/cart";
import { useViewing } from "@/store/viewing";
import { useStore } from "@/components/providers/StoreProvider";
import { useAddToCart } from "@/components/shop/useAddToCart";
import { ADDED_EVENT, type AddedDetail } from "./Barkat";
import { PRICING } from "@/data/business";
import {
  answer, cartLine, greeting, orderCelebration, POSES, priceLine, quickQuestions, quoteLine, reaction, recommend, selectionQuote, tips,
  type Answer, type DeliveryKind, type Lang, type Pose, type ReactionKind,
} from "@/lib/barkat";
import { cn, productThumb, rs } from "@/lib/utils";
import type { CartLine } from "@/lib/types";

const IMG = (p: Pose) => `/images/barkat/${p}.webp`;
const PREFS = "ph-chacha";
const CLOSED = "ph-barkat-closed";
const NAME = "Barkat Chacha";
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
type Prefs = { muted: boolean; minimized: boolean; lang: Lang };

function readPrefs(): Prefs {
  const d: Prefs = { muted: true, minimized: false, lang: "ur" }; // voice is opt-in
  try {
    return { ...d, ...JSON.parse(localStorage.getItem(PREFS) || "{}") };
  } catch {
    return d;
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
          g.gain.exponentialRampToValueAtTime(0.06, t + 0.02);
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

/* optional voice: the browser's own speech engine, a male voice when one exists. The site never needs it. */
const MALE = /male|rishi|ravi|prabhat|madhur|hemant|daniel|george|arthur|aaron|fred|david|alex/i;
function useVoice(muted: boolean, lang: Lang) {
  const [talking, setTalking] = useState(false);
  const speak = useCallback(
    (text: string) => {
      if (muted || typeof window === "undefined" || !("speechSynthesis" in window)) return;
      try {
        const s = window.speechSynthesis;
        s.cancel();
        const clean = text
          .replace(/Rs\.?\s?/g, lang === "en" ? "rupees " : "rupay ")
          .replace(/×/g, lang === "en" ? " times " : " guna ")
          .replace(/=/g, lang === "en" ? " equals " : " barabar ")
          .replace(/[()]/g, ", ");
        const u = new SpeechSynthesisUtterance(clean);
        const voices = s.getVoices();
        const order = ["en-IN", "en-PK", "ur-PK", "en-GB", "en-US"];
        const byLang = (l: string) => voices.filter((v) => v.lang.replace("_", "-").toLowerCase() === l.toLowerCase());
        let voice: SpeechSynthesisVoice | undefined;
        for (const l of order) {
          const vs = byLang(l);
          voice = vs.find((v) => MALE.test(v.name) && !/female/i.test(v.name)) ?? vs[0];
          if (voice) break;
        }
        if (voice) u.voice = voice;
        u.lang = voice?.lang ?? "en-IN";
        u.rate = 0.97;
        u.pitch = 0.82; // a little deeper, warmer
        u.onstart = () => setTalking(true);
        u.onend = u.onerror = () => setTalking(false);
        s.speak(u);
      } catch {
        setTalking(false);
      }
    },
    [muted, lang],
  );
  useEffect(() => {
    if (muted && typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      setTalking(false);
    }
  }, [muted]);
  return { speak, talking };
}

export function BarkatBuddy() {
  const pathname = usePathname();
  const reduce = useReducedMotion();
  const { products } = useStore();
  const lines = useCart((s) => s.lines);
  const couponPercent = useCart((s) => s.couponPercent);
  const openDrawer = useCart((s) => s.openDrawer);
  const setQty = useCart((s) => s.setQty);
  const removeLine = useCart((s) => s.remove);
  const viewing = useViewing((s) => s.current);
  const addToCart = useAddToCart();

  const [ready, setReady] = useState(false);
  const [closed, setClosed] = useState(false);
  const [muted, setMuted] = useState(true);
  const [minimized, setMinimized] = useState(false);
  const [lang, setLang] = useState<Lang>("ur");
  const [pose, setPose] = useState<Pose>("idle");
  const [bubble, setBubble] = useState<Bubble | null>(null);
  const [panel, setPanel] = useState(false);
  const [tab, setTab] = useState<Tab>("hisaab");
  const [delivery, setDelivery] = useState<DeliveryKind>("standard");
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
  const { speak, talking } = useVoice(muted, lang);
  const stateRef = useRef({ panel, pathname, lang, products, speak });
  stateRef.current = { panel, pathname, lang, products, speak };

  const hiddenRoute = pathname.startsWith("/checkout") || pathname.startsWith("/admin");
  const productPage = /^\/shop\/[^/]+/.test(pathname);
  const home = pathname === "/";
  const T = (ur: string, en: string) => (lang === "en" ? en : ur);

  // restore preferences, preload the expressions
  useEffect(() => {
    const p = readPrefs();
    setMuted(p.muted);
    setMinimized(p.minimized);
    setLang(p.lang === "en" ? "en" : "ur");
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
      localStorage.setItem(PREFS, JSON.stringify({ muted, minimized, lang }));
    } catch {}
  }, [muted, minimized, lang, ready]);

  const act = useCallback((p: Pose, ms = 2600) => {
    setPose(p);
    clearTimeout(poseTimer.current);
    poseTimer.current = setTimeout(() => setPose("idle"), ms);
  }, []);
  /** a short speech bubble (the panel already shows everything, so none while it's open) */
  const say = useCallback((text: string, opts: { rec?: boolean; ms?: number } = {}) => {
    stateRef.current.speak(text);
    if (stateRef.current.panel) return;
    const id = Date.now();
    setBubble({ id, text, rec: opts.rec });
    clearTimeout(bubbleTimer.current);
    bubbleTimer.current = setTimeout(() => setBubble((b) => (b?.id === id ? null : b)), opts.ms ?? Math.min(9000, 3500 + text.length * 35));
  }, []);

  // react to real cart changes (adds, + / -, removes), wherever they happen
  useEffect(() => {
    let armed = false;
    const arm = () => setTimeout(() => (armed = true), 400);
    if (useCart.persist?.hasHydrated()) arm();
    const unHyd = useCart.persist?.onFinishHydration(arm);
    const unSub = useCart.subscribe((s, prev) => {
      if (!armed || s.lines === prev.lines) return;
      const { pathname: path, lang: lg } = stateRef.current;
      if (path.startsWith("/checkout") || path.startsWith("/order")) return; // placing an order clears the cart: not a "remove"
      const before = new Map(prev.lines.map((l) => [l.key, l]));
      const after = new Map(s.lines.map((l) => [l.key, l]));
      let ev: { kind: ReactionKind; line?: CartLine } | null = null;
      for (const l of s.lines) {
        const b = before.get(l.key);
        if (!b) ev = { kind: s.lines.length > 1 ? "multi" : "add", line: l };
        else if (l.quantity > b.quantity) ev = { kind: "inc", line: l };
        else if (l.quantity < b.quantity) ev = { kind: "dec", line: l };
      }
      for (const b of prev.lines) if (!after.has(b.key)) ev = { kind: "remove", line: b };
      if (!s.lines.length && prev.lines.length) ev = { kind: "empty" };
      if (!ev) return;
      const r = reaction(ev.kind, lg, ev.line ? `${ev.line.baseName ?? ev.line.name} (${ev.line.size})` : "");
      const up = ev.kind === "add" || ev.kind === "multi" || ev.kind === "inc";
      act(r.pose, up ? 3000 : 2400);
      sfx(up ? "pop" : "down");
      if (up) setParty((n) => n + 1);
      const t = cartTotals(s.lines, s.couponPercent, PRICING.delivery.standard);
      const showRec = (ev.kind === "add" || ev.kind === "multi") && Date.now() - lastRec.current > 120000;
      if (showRec) lastRec.current = Date.now();
      say(r.text + cartLine(t, lg), { rec: showRec });
    });
    return () => {
      unSub();
      unHyd?.();
    };
  }, [act, say, sfx]);

  // react to the product being viewed, its pack size and quantity (debounced, so +/+/+ is one message)
  const prevView = useRef<typeof viewing>(null);
  const viewTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(viewTimer.current), []);
  useEffect(() => {
    if (!ready || !viewing) return;
    const p = products.find((x) => x.id === viewing.productId);
    if (!p) return; // catalog not loaded yet: try again when it is
    const p0 = prevView.current;
    prevView.current = viewing;
    const kind: ReactionKind | null = !p0 || p0.productId !== viewing.productId ? "view" : p0.variantIndex !== viewing.variantIndex ? "variant" : p0.qty !== viewing.qty ? "qty" : null;
    if (!kind) return; // e.g. the catalog refreshed: keep any message already on its way
    clearTimeout(viewTimer.current);
    const sel = viewing;
    viewTimer.current = setTimeout(() => {
      if (document.documentElement.dataset.story === "on") return;
      const lg = stateRef.current.lang;
      const prod = stateRef.current.products.find((x) => x.id === sel.productId) ?? p;
      const cart = useCart.getState();
      const quote = selectionQuote(prod, sel.variantIndex, sel.qty, cart.lines, cart.couponPercent, "standard");
      const r = reaction(kind, lg, prod.name);
      act(r.pose, 2600);
      if (kind === "view") say(`${r.text} ${quoteLine(quote, lg)}`, { ms: 8000 });
      else say(`${r.text} ${quoteLine(quote, lg)}${lg === "en" ? ` With your basket and standard delivery: ${rs(quote.withCart.total)}.` : ` Basket aur standard delivery mila kar: ${rs(quote.withCart.total)}.`}`);
    }, kind === "view" ? 1200 : 550);
  }, [ready, viewing, products, act, say]);
  // leaving the product page: forget it, so coming back greets the product again
  useEffect(() => {
    if (!viewing) prevView.current = null;
  }, [viewing]);

  // never sit on top of a button or link: if anything clickable is under him, he slides to the screen edge
  const [peek, setPeek] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!ready) return;
    let t: ReturnType<typeof setTimeout> | undefined;
    const check = () => {
      const wrap = wrapRef.current, btn = charRef.current;
      if (!wrap || !btn) return;
      const r = btn.getBoundingClientRect();
      // test his resting spot (ignore the current slide offset)
      const shift = wrap.querySelector("[data-peek]") ? r.width * 0.62 : 0;
      const pts: [number, number][] = [];
      for (const fx of [0.15, 0.5, 0.85]) for (const fy of [0.2, 0.55, 0.9]) pts.push([r.left - shift + r.width * fx, r.top + r.height * fy]);
      const hit = pts.some(([x, y]) =>
        document.elementsFromPoint(x, y).some((el) => {
          if (wrap.contains(el) || el.closest("[data-story-hide], header, [data-barkat-ignore]")) return false;
          const c = el.closest("button, a[href], input, select, textarea, [role='button'], [role='radio'], [role='tab']");
          return !!c && !wrap.contains(c);
        }),
      );
      setPeek(hit);
    };
    const schedule = () => {
      clearTimeout(t);
      t = setTimeout(check, 120);
    };
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    const iv = setInterval(check, 1500); // content that moves without scrolling (accordions, toasts)
    return () => {
      clearTimeout(t);
      clearInterval(iv);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [ready, pathname, minimized]);

  // cart page: a quick summary
  useEffect(() => {
    if (!ready || pathname !== "/cart") return;
    const t0 = setTimeout(() => {
      const cart = useCart.getState();
      const t = cartTotals(cart.lines, cart.couponPercent, PRICING.delivery.standard);
      const r = reaction(t.count ? "cart" : "empty", stateRef.current.lang);
      act(r.pose, 2400);
      say(r.text + cartLine(t, stateRef.current.lang));
    }, 900);
    return () => clearTimeout(t0);
  }, [ready, pathname, act, say]);

  // product flies from the pressed button into Barkat Chacha's hands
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

  // order celebration: only when the order page has loaded a real, just-placed order
  useEffect(() => {
    if (!ready || closed) return;
    const onOrder = (e: Event) => {
      const d = (e as CustomEvent<{ orderId?: string }>).detail ?? {};
      setMinimized(false);
      act("celebrate", 4500);
      setParty((n) => n + 5);
      sfx("yay");
      say(orderCelebration(stateRef.current.lang, d.orderId), { ms: 11000 });
    };
    window.addEventListener("ph:order-placed", onOrder);
    return () => window.removeEventListener("ph:order-placed", onOrder);
  }, [ready, closed, act, say, sfx]);

  // greeting (once per visit; not on product/order pages, which have their own messages)
  useEffect(() => {
    if (!ready || closed || hiddenRoute || productPage || pathname.startsWith("/order/") || pathname === "/cart") return;
    try {
      if (sessionStorage.getItem("ph-barkat-hi") === "1") return;
    } catch {}
    const t = setTimeout(() => {
      if (document.documentElement.dataset.story === "on") return; // not during the home intro
      try {
        sessionStorage.setItem("ph-barkat-hi", "1");
      } catch {}
      act("wave", 3200);
      say(greeting(stateRef.current.lang), { ms: 6000 });
    }, 3500);
    return () => clearTimeout(t);
  }, [ready, closed, hiddenRoute, productPage, pathname, act, say]);

  // Esc closes the panel
  useEffect(() => {
    if (!panel) return;
    const on = (e: KeyboardEvent) => e.key === "Escape" && setPanel(false);
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  }, [panel]);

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
      const viewed = viewing ? products.find((x) => x.id === viewing.productId) : undefined;
      const a = answer(t, products, lang, viewed);
      setChat((c) => [...c, { from: "uncle", text: a.text, link: a.link }]);
      speak(a.text);
      act("thumbs", 1800);
    }, 600);
  };

  const close = () => {
    setPanel(false);
    setBubble(null);
    setClosed(true);
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    try {
      sessionStorage.setItem(CLOSED, "1");
    } catch {}
  };
  const toggleMute = () => {
    setMuted((m) => {
      if (m) setTimeout(() => stateRef.current.speak(lang === "en" ? "Voice on. Hello!" : "Awaz on. Assalam-o-Alaikum janab!"), 50);
      return !m;
    });
  };
  const minimize = () => {
    setPanel(false);
    setBubble(null);
    setMinimized(true);
  };

  if (!ready || closed || hiddenRoute) return null;

  const totals = cartTotals(lines, couponPercent, PRICING.delivery[delivery]);
  const viewed = productPage && viewing ? products.find((x) => x.id === viewing.productId) : undefined;
  const quote = viewed && viewing ? selectionQuote(viewed, viewing.variantIndex, viewing.qty, lines, couponPercent, delivery) : null;
  const rec = recommend(products, lines, lang, viewed?.id);
  const tipList = tips(lang, viewed);

  // bottom-right, clear of the home WhatsApp button and the product page's mobile buy bar
  const pos = cn(
    "fixed right-3 z-[45] md:right-6",
    home ? "bottom-[88px] md:bottom-[108px]" : productPage ? "bottom-[92px] md:bottom-6" : "bottom-[calc(env(safe-area-inset-bottom)+12px)] md:bottom-6",
  );
  const panelPos = home
    ? "bottom-[172px] max-h-[min(580px,calc(100svh-272px))] md:bottom-[220px] md:max-h-[min(580px,calc(100svh-320px))]"
    : productPage
      ? "bottom-[176px] max-h-[min(580px,calc(100svh-276px))] md:bottom-[136px] md:max-h-[min(580px,calc(100svh-236px))]"
      : "bottom-[96px] max-h-[min(580px,calc(100svh-196px))] md:bottom-[136px] md:max-h-[min(580px,calc(100svh-236px))]";

  const iconBtn = "grid size-7 place-items-center rounded-full text-forest-900/70 hover:bg-forest-900/10";
  const controls = (
    <div className="flex items-center gap-0.5">
      <button type="button" onClick={() => setLang((l) => (l === "en" ? "ur" : "en"))} className="flex h-7 items-center gap-1 rounded-full px-2 text-[11px] font-bold text-forest-900/80 hover:bg-forest-900/10" aria-label={lang === "en" ? "Switch to Roman Urdu" : "Switch to English"} title={lang === "en" ? "Roman Urdu" : "English"}>
        <Languages className="size-3.5" />{lang === "en" ? "UR" : "EN"}
      </button>
      <button type="button" onClick={toggleMute} className={iconBtn} aria-label={muted ? T("Awaz on karein", "Turn voice on") : T("Khamosh karein", "Mute")} aria-pressed={!muted} title={muted ? "Unmute" : "Mute"}>
        {muted ? <VolumeX className="size-4" /> : <Volume2 className="size-4" />}
      </button>
      <button type="button" onClick={minimize} className={iconBtn} aria-label={T("Chhota karein", "Minimise")} title="Minimise">
        <Minus className="size-4" />
      </button>
      <button type="button" onClick={close} className={iconBtn} aria-label={T("Barkat Chacha ko band karein", "Close Barkat Chacha")} title="Close">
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
          aria-label={T("Barkat Chacha ko wapas bulayein", "Bring back Barkat Chacha")}
          title={NAME}
        >
          <img src={IMG("idle")} alt="" className="absolute left-1/2 top-[-2px] w-[150%] max-w-none -translate-x-1/2" />
          {totals.count > 0 && <span className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-forest-800 px-1 text-[10px] font-extrabold text-cream-50 ring-2 ring-cream-50">{totals.count}</span>}
        </button>
      </div>
    );

  return (
    <>
      <div ref={wrapRef} className={pos} data-story-hide>
        {/* speech bubble */}
        <AnimatePresence>
          {bubble && !panel && (
            <motion.div
              key={bubble.id}
              initial={{ opacity: 0, y: 10, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 6, scale: 0.95 }}
              transition={reduce ? { duration: 0.15 } : { type: "spring", stiffness: 380, damping: 26 }}
              className="absolute bottom-full right-0 mb-2 w-[min(72vw,260px)] origin-bottom-right rounded-2xl rounded-br-md bg-cream-50 p-3 text-[13px] leading-snug text-forest-950 shadow-[0_18px_40px_-14px_rgba(13,58,36,0.55)] ring-1 ring-gold-300/70"
              role="status"
              aria-live="polite"
              data-testid="barkat-bubble"
            >
              <button type="button" onClick={() => setBubble(null)} className="absolute right-1.5 top-1.5 grid size-6 place-items-center rounded-full text-forest-900/50 hover:bg-forest-900/10" aria-label={T("Band karein", "Dismiss")}>
                <X className="size-3.5" />
              </button>
              <p className="pr-5"><b className="text-earth-600">{NAME}: </b>{bubble.text}</p>
              {bubble.rec && rec && (
                <div className="mt-2 flex items-center gap-2 rounded-xl bg-sage-100 p-2">
                  <img src={productThumb(rec.product)} alt="" className="size-10 shrink-0 rounded-lg object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-bold">{rec.product.name}</p>
                    <p className="text-[11px] text-muted">{rec.product.variants[0].size} · {rs(rec.product.variants[0].price)}</p>
                  </div>
                  <button type="button" onClick={() => addToCart(rec.product)} className="grid size-8 shrink-0 place-items-center rounded-full bg-forest-800 text-cream-50 hover:bg-forest-700" aria-label={T(`${rec.product.name} basket mein daalein`, `Add ${rec.product.name} to basket`)}>
                    <Plus className="size-4" />
                  </button>
                </div>
              )}
              <button type="button" onClick={() => { setPanel(true); setTab("hisaab"); setBubble(null); }} className="mt-1.5 text-[11px] font-bold text-forest-700 underline-offset-2 hover:underline">
                {T("Poora hisaab dekhein", "See full breakdown")}
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* shopping progress */}
        {totals.count > 0 && !panel && !bubble && !peek && (
          <button type="button" onClick={() => { setPanel(true); setTab("hisaab"); }} className="absolute bottom-1 right-full mr-1.5 flex items-center gap-1 whitespace-nowrap rounded-full bg-forest-800 px-2.5 py-1 text-[11px] font-bold text-cream-50 shadow-lg ring-2 ring-cream-50" aria-label={T(`Basket: ${totals.count} item, ${rs(totals.subtotal)}`, `Basket: ${totals.count} items, ${rs(totals.subtotal)}`)} data-testid="barkat-progress">
            <ShoppingBasket className="size-3.5" />{totals.count} · {rs(totals.subtotal)}
          </button>
        )}

        {/* the character */}
        <div className={cn("group relative transition-[transform,opacity] duration-500 ease-[var(--ease-out-expo)]", peek && !panel && !bubble && "translate-x-[62%] opacity-90")} data-testid="barkat-body" data-peek={peek && !panel && !bubble ? "1" : undefined}>
          <button
            ref={charRef}
            type="button"
            onClick={() => { setPanel((p) => !p); setBubble(null); act("wave", 1600); }}
            className="relative block size-[72px] md:size-[100px]"
            aria-label={T("Barkat Chacha se baat karein", "Talk to Barkat Chacha")}
            aria-expanded={panel}
            aria-haspopup="dialog"
            data-testid="barkat-char"
          >
            <span className="absolute inset-x-1 bottom-0 top-[22%] rounded-full bg-gradient-to-b from-gold-300 via-gold-400 to-earth-500 shadow-[0_14px_34px_-10px_rgba(13,58,36,0.7)] ring-2 ring-cream-50" />
            {/* the figure rises out of the gold disc: masked to the disc below its middle, free above it */}
            <div className="absolute -inset-x-[15%] -top-[30%] bottom-0" style={DISC_MASK}>
              <div ref={tiltRef} className="absolute inset-0 transition-transform duration-300 ease-out">
                <div className={cn("absolute inset-0", !reduce && "barkat-bob", !reduce && talking && "barkat-talk")}>
                  <AnimatePresence mode="popLayout" initial={false}>
                    <motion.img
                      key={pose}
                      src={IMG(pose)}
                      alt=""
                      draggable={false}
                      initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.9, y: 6, rotate: -3 }}
                      animate={{ opacity: 1, scale: 1, y: 0, rotate: 0 }}
                      exit={{ opacity: 0, scale: 1.04 }}
                      transition={reduce ? { duration: 0.15 } : { type: "spring", stiffness: 420, damping: 22 }}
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
          <div className="absolute -left-2 top-[18%] flex flex-col gap-1 transition-opacity md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100">
            <button type="button" onClick={toggleMute} className="grid size-6 place-items-center rounded-full bg-cream-50 text-forest-900 shadow ring-1 ring-forest-900/10" aria-label={muted ? T("Awaz on karein", "Turn voice on") : T("Khamosh karein", "Mute")} aria-pressed={!muted} title={muted ? "Unmute" : "Mute"}>
              {muted ? <VolumeX className="size-3" /> : <Volume2 className="size-3" />}
            </button>
            <button type="button" onClick={minimize} className="grid size-6 place-items-center rounded-full bg-cream-50 text-forest-900 shadow ring-1 ring-forest-900/10" aria-label={T("Chhota karein", "Minimise")} title="Minimise">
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
            transition={reduce ? { duration: 0.15 } : { type: "spring", stiffness: 360, damping: 30 }}
            className={cn("fixed right-3 z-[46] flex w-[min(calc(100vw-24px),370px)] origin-bottom-right flex-col overflow-hidden rounded-3xl bg-cream-50 shadow-[0_30px_80px_-20px_rgba(13,58,36,0.6)] ring-1 ring-gold-300/70 md:right-6", panelPos)}
            role="dialog"
            aria-label={NAME}
            data-story-hide
            data-testid="barkat-panel"
          >
            <div className="flex items-center gap-2 border-b border-forest-900/10 bg-gradient-to-r from-gold-100 to-cream-50 px-3 py-2">
              <img src={IMG(talking ? "thumbs" : "idle")} alt="" className="size-10 rounded-full bg-gold-300 object-cover object-top" />
              <div className="min-w-0 flex-1">
                <p className="font-display text-lg leading-none text-forest-900">{NAME}</p>
                <p className="truncate text-[11px] text-muted">{totals.count ? T(`${totals.count} item · ${rs(totals.subtotal)}`, `${totals.count} items · ${rs(totals.subtotal)}`) : T("Aap ka shopping saathi", "Your shopping companion")}</p>
              </div>
              {controls}
              <button type="button" onClick={() => setPanel(false)} className={iconBtn} aria-label={T("Panel band karein", "Close panel")}>
                <ChevronDown className="size-4" />
              </button>
            </div>
            <div className="flex gap-1 border-b border-forest-900/10 p-1.5" role="tablist">
              {([["hisaab", T("Hisaab", "Total"), Calculator], ["mashwara", T("Mashwara", "Tips"), Sparkles], ["poochein", T("Poochein", "Ask"), MessageCircle]] as const).map(([k, label, Icon]) => (
                <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={cn("flex flex-1 items-center justify-center gap-1.5 rounded-full py-1.5 text-xs font-bold transition", tab === k ? "bg-forest-800 text-cream-50" : "text-forest-900/70 hover:bg-forest-900/5")}>
                  <Icon className="size-3.5" />{label}
                </button>
              ))}
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-3 text-sm" data-lenis-prevent>
              {tab === "hisaab" && (
                <div className="space-y-3">
                  {/* the product being viewed right now */}
                  {quote && viewed && (
                    <section className="rounded-2xl bg-sage-100 p-3" aria-label={T("Abhi ka intikhab", "Current selection")} data-testid="barkat-quote">
                      <p className="text-[11px] font-bold uppercase tracking-wide text-forest-700">{T("Abhi aap dekh rahe hain", "You're viewing")}</p>
                      <div className="mt-2 flex items-center gap-2">
                        <img src={productThumb(viewed)} alt="" className="size-11 shrink-0 rounded-lg object-cover" />
                        <p className="min-w-0 flex-1 text-xs font-bold leading-tight">{quote.name}</p>
                      </div>
                      <dl className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 text-xs">
                        <dt className="text-muted">{T("Pack size", "Pack size")}</dt><dd className="text-right font-bold">{quote.size}</dd>
                        <dt className="text-muted">{T("Quantity", "Quantity")}</dt><dd className="text-right font-bold">{quote.qty}</dd>
                        <dt className="text-muted">{T("Aik ki qeemat", "Unit price")}</dt><dd className="text-right font-bold">{rs(quote.unit)}</dd>
                        <dt className="font-bold">Subtotal</dt><dd className="text-right font-bold text-forest-700" data-testid="barkat-quote-subtotal">{rs(quote.subtotal)}</dd>
                      </dl>
                      {quote.inCart > 0 && <p className="mt-1 text-[11px] text-muted">{T(`Basket mein pehle se ${quote.inCart} hain.`, `${quote.inCart} already in your basket.`)}</p>}
                      <p className="mt-1 text-[11px] text-muted">{T("Pack size aur quantity product page par badlein, yahan foran update hoga.", "Change the pack size and quantity on the page; this updates instantly.")}</p>
                      <button type="button" disabled={!viewed.inStock} onClick={() => addToCart(viewed, viewed.variants[viewing!.variantIndex], quote.qty)} className="btn btn-primary mt-2 w-full justify-center py-2 text-xs">
                        <Plus className="size-4" />{T(`Basket mein daalein · ${rs(quote.subtotal)}`, `Add to basket · ${rs(quote.subtotal)}`)}
                      </button>
                      <p className="mt-2 text-[11px]">{T("Add karne ke baad basket ka total", "Basket total after adding")}: <b data-testid="barkat-quote-total">{rs(quote.withCart.total)}</b> <span className="text-muted">({rs(quote.withCart.subtotal)} + {T("delivery", "delivery")} {rs(quote.withCart.delivery)}{quote.withCart.discount ? ` − ${rs(quote.withCart.discount)}` : ""})</span></p>
                    </section>
                  )}

                  {/* the real basket */}
                  {lines.length === 0 ? (
                    <p className="rounded-2xl bg-gold-100/70 p-3 text-forest-900">{reaction("empty", lang).text}</p>
                  ) : (
                    <section aria-label={T("Aap ka basket", "Your basket")}>
                      <p className="text-[11px] font-bold uppercase tracking-wide text-forest-700">{T("Aap ka basket", "Your basket")}</p>
                      <ul className="divide-y divide-forest-900/10" data-testid="barkat-lines">
                        {lines.map((l) => (
                          <li key={l.key} className="flex items-center gap-2 py-2">
                            <img src={l.image} alt="" className="size-10 shrink-0 rounded-lg object-cover" />
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-xs font-bold">{l.baseName ?? l.name}</p>
                              <p className="text-[11px] text-muted">{l.size} · {rs(l.price)}</p>
                              <div className="mt-1 flex items-center gap-1">
                                <button type="button" onClick={() => setQty(l.key, l.quantity - 1)} className="grid size-6 place-items-center rounded-full border border-forest-900/15 hover:bg-forest-900/5" aria-label={T(`${l.baseName ?? l.name} kam karein`, `Decrease ${l.baseName ?? l.name}`)}><Minus className="size-3" /></button>
                                <span className="w-6 text-center text-xs font-bold" aria-live="polite">{l.quantity}</span>
                                <button type="button" onClick={() => setQty(l.key, l.quantity + 1)} className="grid size-6 place-items-center rounded-full border border-forest-900/15 hover:bg-forest-900/5" aria-label={T(`${l.baseName ?? l.name} barhayein`, `Increase ${l.baseName ?? l.name}`)}><Plus className="size-3" /></button>
                                <button type="button" onClick={() => removeLine(l.key)} className="ml-1 grid size-6 place-items-center rounded-full text-forest-900/50 hover:bg-destructive/10 hover:text-destructive" aria-label={T(`${l.baseName ?? l.name} nikal dein`, `Remove ${l.baseName ?? l.name}`)}><Trash2 className="size-3" /></button>
                              </div>
                            </div>
                            <b className="text-xs">{rs(l.price * l.quantity)}</b>
                          </li>
                        ))}
                      </ul>

                      {/* delivery calculator, with the checkout's own two rates */}
                      <div className="mt-2 grid grid-cols-2 gap-1.5" role="radiogroup" aria-label={T("Delivery", "Delivery")}>
                        {(Object.keys(PRICING.delivery) as DeliveryKind[]).map((k) => (
                          <button key={k} type="button" role="radio" aria-checked={delivery === k} onClick={() => setDelivery(k)} className={cn("rounded-xl border p-2 text-left text-[11px] transition", delivery === k ? "border-forest-800 bg-forest-800 text-cream-50" : "border-forest-900/15 hover:border-forest-700")}>
                            <b className="block">{PRICING.deliveryLabels[k].title.replace(" Delivery", "")} · {rs(PRICING.delivery[k])}</b>
                            <span className="opacity-75">{PRICING.deliveryLabels[k].eta}</span>
                          </button>
                        ))}
                      </div>

                      <dl className="mt-2 space-y-1 rounded-2xl bg-gold-100/70 p-3 text-xs" data-testid="barkat-totals">
                        <div className="flex justify-between"><dt>{T(`Saaman (${totals.count})`, `Items (${totals.count})`)}</dt><dd className="font-bold" data-testid="barkat-subtotal">{rs(totals.subtotal)}</dd></div>
                        <div className="flex justify-between"><dt>{PRICING.deliveryLabels[delivery].title}</dt><dd className="font-bold" data-testid="barkat-delivery">{rs(totals.delivery)}</dd></div>
                        {totals.discount > 0 && <div className="flex justify-between text-forest-700"><dt>{T("Coupon discount", "Coupon discount")}</dt><dd className="font-bold">−{rs(totals.discount)}</dd></div>}
                        <div className="flex justify-between border-t border-forest-900/10 pt-1.5 text-sm"><dt className="font-bold">Total</dt><dd className="font-bold" data-testid="barkat-total">{rs(totals.total)}</dd></div>
                      </dl>
                      <p className="mt-2 text-[11px] leading-relaxed text-muted">
                        {T(`Delivery sirf ${PRICING.cities.join(" aur ")} mein. Delivery checkout par aap khud chunte hain; wahan yahi rakam tasdeeq hogi.`, `Delivery only in ${PRICING.cities.join(" and ")}. You pick delivery at checkout, where this amount is confirmed.`)}
                      </p>
                      <div className="mt-3 flex gap-2">
                        <button type="button" onClick={() => { setPanel(false); openDrawer(true); }} className="btn btn-ghost flex-1 justify-center py-2 text-xs"><ShoppingBasket className="size-4" />{T("Basket", "Basket")}</button>
                        <Link href="/checkout" onClick={() => setPanel(false)} className="btn btn-primary flex-1 justify-center py-2 text-xs">Checkout</Link>
                      </div>
                    </section>
                  )}
                </div>
              )}

              {tab === "mashwara" && (
                <div className="space-y-3">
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
                        <Plus className="size-4" />{T(`${rec.product.variants[0].size} basket mein daalein (${rs(rec.product.variants[0].price)})`, `Add ${rec.product.variants[0].size} (${rs(rec.product.variants[0].price)})`)}
                      </button>
                    </div>
                  ) : (
                    <p className="rounded-2xl bg-sage-100 p-3">{T("Wah! Aap ke basket mein hamari har cheez mojood hai. Barkat hi barkat!", "Wow, your basket has every one of our products!")}</p>
                  )}
                  <section aria-label={T("Shopping tips", "Shopping tips")}>
                    <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-forest-700"><Lightbulb className="size-3.5" />{T("Kaam ki baatein", "Shopping tips")}</p>
                    <ul className="mt-1.5 space-y-1.5 text-xs">
                      {tipList.map((t) => <li key={t} className="rounded-xl bg-gold-100/60 px-3 py-2">{t}</li>)}
                    </ul>
                  </section>
                  <Link href="/shop" onClick={() => setPanel(false)} className="block text-center text-xs font-bold text-forest-700 hover:underline">{T("Saare products dekhein", "See all products")}</Link>
                </div>
              )}

              {tab === "poochein" && (
                <div className="flex flex-col gap-2" aria-live="polite">
                  {chat.length === 0 && <p className="rounded-2xl bg-sage-100 p-3">{T("Poochiye janab! Qeemat, pack size, delivery, payment ya order kaise karein. Jo mujhe pakka maloom hai wahi bataunga.", "Ask me about prices, pack sizes, delivery, payment or how to order. I'll only tell you what I know for sure.")}</p>}
                  {chat.map((m, i) => (
                    <div key={i} className={cn("max-w-[88%] whitespace-pre-line rounded-2xl px-3 py-2 text-[13px]", m.from === "you" ? "self-end rounded-br-md bg-forest-800 text-cream-50" : "self-start rounded-bl-md bg-gold-100 text-forest-950")} data-testid={m.from === "uncle" ? "barkat-answer" : undefined}>
                      {m.text}
                      {m.link &&
                        (m.link.external ? (
                          <a href={m.link.href} target="_blank" rel="noopener noreferrer" className="mt-1 block text-xs font-bold text-forest-700 underline">{m.link.label}</a>
                        ) : (
                          <Link href={m.link.href} onClick={() => setPanel(false)} className="mt-1 block text-xs font-bold text-forest-700 underline">{m.link.label}</Link>
                        ))}
                    </div>
                  ))}
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {quickQuestions(lang).map((x) => (
                      <button key={x} type="button" onClick={() => ask(x)} className="rounded-full border border-forest-900/15 px-2.5 py-1 text-[11px] font-semibold hover:bg-forest-900/5">{x}</button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {tab === "poochein" && (
              <form onSubmit={(e) => { e.preventDefault(); ask(q); }} className="flex items-center gap-2 border-t border-forest-900/10 p-2">
                <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={T("Apna sawal likhein…", "Type your question…")} className="min-w-0 flex-1 rounded-full border border-forest-900/15 bg-white px-3 py-2 text-base outline-none focus:border-forest-700 md:text-sm" aria-label={T("Barkat Chacha se sawal", "Question for Barkat Chacha")} />
                <button type="submit" className="grid size-9 place-items-center rounded-full bg-forest-800 text-cream-50 hover:bg-forest-700" aria-label={T("Bhejein", "Send")}><SendHorizonal className="size-4" /></button>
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
