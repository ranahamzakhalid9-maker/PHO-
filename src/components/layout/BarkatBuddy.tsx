"use client";
/* eslint-disable @next/next/no-img-element */
/**
 * Barkat Chacha: floating shopping companion (bottom-right).
 * One character design (the owner's Barkat Chacha) in six pre-rendered expressions (smiling, waving, happy,
 * thinking, surprised, celebrating), animated in 2.5D. It is NOT a rigged 3D model and has no true lip-sync:
 * he speaks the owner's 15 recorded lines (see lib/barkatVoice) and, while a line plays, changes expression on
 * cue and bounces in time with the loudness of his voice.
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
import { useWishlist } from "@/store/wishlist";
import { loudness, MOMENTS, poseAt, type MomentKey } from "@/lib/barkatVoice";
import { PRICING } from "@/data/business";
import {
  answer, line, orderCelebration, POSES, priceLine, quickQuestions, reaction, recommend, selectionQuote, suggestionVoice, tips,
  type Answer, type DeliveryKind, type Lang, type Line, type Pose, type ReactionKind,
} from "@/lib/barkat";
import { cn, productThumb, rs } from "@/lib/utils";
import type { CartLine } from "@/lib/types";

const IMG = (p: Pose) => `/images/barkat/${p}.webp`;
const PREFS = "ph-chacha-v2";
const OLD_PREFS = "ph-chacha";
const SAID = "ph-barkat-said";
const VISITED = "ph-barkat-visited";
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
  // voice on by default; it still waits for the visitor's first tap/click/key (browser autoplay rules)
  const d: Prefs = { muted: false, minimized: false, lang: "ur" };
  try {
    const cur = localStorage.getItem(PREFS);
    if (cur) return { ...d, ...JSON.parse(cur) };
    const old = JSON.parse(localStorage.getItem(OLD_PREFS) || "{}") as Partial<Prefs>;
    return { ...d, minimized: !!old.minimized, lang: old.lang === "en" ? "en" : "ur" };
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

/* voice: the owner's 15 recorded lines, static mp3s.
 * - one clip at a time: a new line stops the current one (or waits, when queued or the current one has only
 *   just begun), so two voices never overlap;
 * - a line asked for before the visitor's first tap/click/key waits for it (browser autoplay rules) and plays
 *   then if it is still fresh;
 * - while a line plays he takes the expressions written for it and bounces with its loudness. */
type PlayOpts = { queue?: boolean; onPose?: (p: Pose) => void; onStart?: () => void; /** if the browser refuses, skip it rather than keep it for the next tap */ drop?: boolean };
type Job = { key: MomentKey } & PlayOpts;
function useVoice(silent: boolean, figRef: React.RefObject<HTMLDivElement | null>, still: boolean) {
  const [talking, setTalking] = useState<MomentKey | null>(null);
  const audio = useRef<HTMLAudioElement | null>(null);
  const startedAt = useRef(0);
  const queue = useRef<Job[]>([]);
  const pending = useRef<(Job & { at: number }) | null>(null);
  const unlocked = useRef(false);
  const raf = useRef(0);
  const silentRef = useRef(silent);
  silentRef.current = silent;
  const stillRef = useRef(still);
  stillRef.current = still;

  const settle = useCallback(() => {
    cancelAnimationFrame(raf.current);
    if (figRef.current) figRef.current.style.transform = "";
  }, [figRef]);

  const startRef = useRef<(j: Job) => void>(() => {});
  startRef.current = (job: Job) => {
    const m = MOMENTS[job.key];
    const old = audio.current;
    audio.current = null;
    old?.pause();
    settle();
    const a = new Audio(m.src);
    audio.current = a;
    startedAt.current = Date.now();
    let shown: Pose | null = null;
    const tick = () => {
      if (audio.current !== a) return;
      const t = a.currentTime;
      const p = poseAt(m, t);
      if (p !== shown) {
        shown = p;
        job.onPose?.(p);
      }
      const l = loudness(m, t);
      if (figRef.current && !stillRef.current)
        figRef.current.style.transform = `translateY(${(-l * 3.2).toFixed(2)}px) scale(${(1 + l * 0.03).toFixed(3)}, ${(1 - l * 0.022).toFixed(3)}) rotate(${(l * 1.4 * Math.sin(t * 8)).toFixed(2)}deg)`;
      raf.current = requestAnimationFrame(tick);
    };
    const done = () => {
      if (audio.current !== a) return;
      audio.current = null;
      settle();
      setTalking(null);
      job.onPose?.("idle");
      const next = queue.current.shift();
      if (next && !silentRef.current) startRef.current(next);
    };
    a.onplaying = () => {
      if (audio.current !== a) return;
      setTalking(job.key);
      cancelAnimationFrame(raf.current);
      raf.current = requestAnimationFrame(tick);
    };
    a.onended = done;
    a.onerror = done;
    job.onStart?.();
    a.play().catch(() => {
      // autoplay refused: keep it for the visitor's next tap/click/key
      if (audio.current !== a) return;
      audio.current = null;
      settle();
      setTalking(null);
      unlocked.current = false;
      queue.current = [];
      if (!job.drop) pending.current = { ...job, onStart: undefined, at: Date.now() };
    });
  };

  const stop = useCallback(() => {
    queue.current = [];
    pending.current = null;
    const a = audio.current;
    audio.current = null;
    a?.pause();
    settle();
    setTalking(null);
  }, [settle]);

  /** returns false when the voice is off (the caller then shows the line as text only) */
  const play = useCallback((key: MomentKey, opts: PlayOpts = {}) => {
    if (silentRef.current) return false;
    const job: Job = { key, ...opts };
    if (!unlocked.current) {
      if (opts.drop) return false;
      if (opts.queue && pending.current) queue.current.push(job);
      else {
        queue.current = [];
        pending.current = { ...job, at: Date.now() };
      }
      opts.onStart?.();
      return true;
    }
    if (audio.current && (opts.queue || Date.now() - startedAt.current < 1200)) {
      // finish the current line first (a line that has only just begun is not cut off)
      if (opts.queue) queue.current.push(job);
      else queue.current = [job];
      if (!opts.queue) opts.onStart?.();
      return true;
    }
    queue.current = [];
    startRef.current(job);
    return true;
  }, []);

  // the visitor's first tap/click/key unlocks audio; play what was waiting if it is still fresh
  useEffect(() => {
    const nav = navigator as Navigator & { userActivation?: { hasBeenActive: boolean; isActive: boolean } };
    if (nav.userActivation?.hasBeenActive) unlocked.current = true;
    const on = () => {
      if (unlocked.current) return;
      // only events the browser itself counts as the visitor's go-ahead (a bare Shift press, for example, is not)
      if (nav.userActivation && !nav.userActivation.isActive && !nav.userActivation.hasBeenActive) return;
      unlocked.current = true;
      const p = pending.current;
      pending.current = null;
      if (p && Date.now() - p.at < 30000 && !silentRef.current) startRef.current({ ...p, onStart: undefined });
      else queue.current = [];
    };
    const evs = ["pointerdown", "keydown", "touchend"] as const;
    evs.forEach((e) => window.addEventListener(e, on, { capture: true }));
    return () => evs.forEach((e) => window.removeEventListener(e, on, { capture: true }));
  }, []);

  useEffect(() => {
    if (silent) stop();
  }, [silent, stop]);
  useEffect(() => stop, [stop]);

  const busy = useCallback(() => !!audio.current || !!pending.current, []);
  return { play, stop, talking, busy };
}

/* when each line may be said: page lines once a visit; a few quick-fire actions not again within seconds */
const ONCE: MomentKey[] = ["welcome", "welcomeBack", "shop", "about", "contact", "faq", "track"];
const COOLDOWN: Partial<Record<MomentKey, number>> = { size: 4000, qtyUp: 4000, qtyDown: 4000, remove: 2500, open: 20000, close: 20000, question: 15000, language: 3000 };
const saidThisVisit = (k: MomentKey) => {
  try {
    return (JSON.parse(sessionStorage.getItem(SAID) || "[]") as string[]).includes(k);
  } catch {
    return false;
  }
};
const markSaid = (k: MomentKey) => {
  try {
    const l = JSON.parse(sessionStorage.getItem(SAID) || "[]") as string[];
    sessionStorage.setItem(SAID, JSON.stringify([...l, k]));
  } catch {}
};

/** Which of two alternating lines comes next: counted for the whole visit, so a page reload doesn't restart it. */
function turn(ref: { current: number }, name: string) {
  const k = "ph-barkat-turn-" + name;
  try {
    ref.current = Math.max(ref.current, Number(sessionStorage.getItem(k)) || 0);
    sessionStorage.setItem(k, String(ref.current + 1));
  } catch {}
  return ref.current++;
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
  const lastAdded = useRef(0);
  const addN = useRef(0);
  const viewN = useRef(0);
  const lastSaid = useRef<Partial<Record<MomentKey, number>>>({});
  const voiceRef = useRef<HTMLDivElement>(null);
  const hiddenRoute = pathname.startsWith("/checkout") || pathname.startsWith("/admin");
  // closed (or not shown on this page) means silent too: never a voice without Barkat Chacha on screen
  const silent = muted || closed || hiddenRoute;
  const sfx = useSfx(silent);
  const { play, talking } = useVoice(silent, voiceRef, !!reduce);
  const stateRef = useRef({ panel, pathname, lang, products, silent });
  stateRef.current = { panel, pathname, lang, products, silent };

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
  const showBubble = useCallback((text: string, opts: { rec?: boolean; ms?: number } = {}) => {
    if (stateRef.current.panel) return;
    const id = Date.now();
    setBubble({ id, text, rec: opts.rec });
    clearTimeout(bubbleTimer.current);
    bubbleTimer.current = setTimeout(() => setBubble((b) => (b?.id === id ? null : b)), opts.ms ?? (opts.rec ? 7000 : 4200));
  }, []);
  /** a text-only compliment (no recorded line for it) */
  const say = useCallback((l: Line | null, opts: { rec?: boolean; ms?: number } = {}) => {
    if (l) showBubble(l.text, opts);
  }, [showBubble]);
  /**
   * one of the 15 recorded lines, when its event really happens: voice (if on) + expressions + the words in a bubble.
   * Returns false when it was said too recently (or already this visit), so the caller can fall back to text.
   */
  const moment = useCallback(
    (key: MomentKey, opts: { text?: string; rec?: boolean; ms?: number; queue?: boolean; bubble?: boolean; drop?: boolean } = {}) => {
      const now = Date.now();
      if (ONCE.includes(key) && saidThisVisit(key)) return false;
      if (now - (lastSaid.current[key] ?? -1e9) < (COOLDOWN[key] ?? 0)) return false;
      if (ONCE.includes(key)) markSaid(key);
      lastSaid.current[key] = now;
      const m = MOMENTS[key];
      const secs = m.env.length / 30;
      const show = () => opts.bubble !== false && showBubble(opts.text ?? (stateRef.current.lang === "en" ? m.en : m.ur), { rec: opts.rec, ms: opts.ms ?? Math.max(opts.rec ? 7000 : 4200, secs * 1000 + 1200) });
      const onPose = (p: Pose) => {
        clearTimeout(poseTimer.current);
        setPose(p);
      };
      if (!play(key, { queue: opts.queue, drop: opts.drop, onPose, onStart: show })) {
        // voice off: the same line as text, with its first expression
        if (!opts.queue && !opts.drop) {
          show();
          act(m.poses[0][1], Math.max(2400, secs * 1000));
        }
      }
      return true;
    },
    [play, showBubble, act],
  );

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
      const r = reaction(ev.kind, lg);
      if (!r) return;
      const up = ev.kind === "add" || ev.kind === "multi" || ev.kind === "inc";
      if (up) setParty((n) => n + 1);
      const showRec = (ev.kind === "add" || ev.kind === "multi") && Date.now() - lastRec.current > 120000;
      if (showRec) lastRec.current = Date.now();
      // an Add to cart press (not the basket's own + button) counts as adding
      const pressedAdd = Date.now() - lastAdded.current < 1500;
      const key: MomentKey =
        ev.kind === "add" ? "addFirst"
        : ev.kind === "multi" || (ev.kind === "inc" && pressedAdd) ? ((turn(addN, "add") % 2 ? "addMore2" : "addMore1") as MomentKey)
        : ev.kind === "inc" ? "qtyUp"
        : ev.kind === "dec" ? "qtyDown"
        : ev.kind === "remove" ? "remove"
        : "empty";
      if (!moment(key, { rec: showRec })) {
        act(r.pose, up ? 3000 : 2400);
        say(r, { rec: showRec });
      }
      // with the suggestion card: his atta / ghee suggestion, after the add line
      if (showRec) {
        const sv = suggestionVoice(stateRef.current.products, s.lines, lg);
        if (sv) moment(sv, { queue: true, bubble: false });
      }
    });
    return () => {
      unSub();
      unHyd?.();
    };
  }, [act, say, moment]);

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
      // opening a product (two lines, taking turns), a pack size change, a bigger or smaller quantity
      const key: MomentKey = kind === "view" ? ((turn(viewN, "view") % 2 ? "product2" : "product1") as MomentKey) : kind === "variant" ? "size" : sel.qty > (p0?.qty ?? 0) ? "qtyUp" : "qtyDown";
      if (moment(key)) return;
      const r = reaction(kind, stateRef.current.lang);
      if (!r) return;
      act(r.pose, 2600);
      say(r);
    }, kind === "view" ? 1200 : 700);
  }, [ready, viewing, products, act, say, moment]);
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
      const shifted = !!wrap.querySelector("[data-peek]");
      const pts: [number, number][] = [];
      for (const fx of [0.15, 0.5, 0.85]) for (const fy of [0.2, 0.55, 0.9]) pts.push(shifted ? [r.right - (r.width / 0.72) * (0.18 + 1 - fx), r.bottom - (r.height / 0.72) * (1 - fy)] : [r.left + r.width * fx, r.top + r.height * fy]);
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
      const full = useCart.getState().lines.length > 0;
      if (moment(full ? "cart" : "cartEmpty")) return;
      const r = reaction(full ? "cart" : "empty", stateRef.current.lang);
      if (!r) return;
      act(r.pose, 2400);
      say(r);
    }, 900);
    return () => clearTimeout(t0);
  }, [ready, pathname, act, say, moment]);

  // product flies from the pressed button into Barkat Chacha's hands
  useEffect(() => {
    const on = (e: Event) => {
      const d = (e as CustomEvent<AddedDetail>).detail ?? {};
      lastAdded.current = Date.now();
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
      setParty((n) => n + 5);
      const lg = stateRef.current.lang;
      const text = d.orderId ? (lg === "en" ? `Congratulations! Your order ${d.orderId} is booked!` : `Mubarak ho janab! Aapka order ${d.orderId} book ho gaya!`) : orderCelebration(lg).text;
      // the confirmed order: congratulations, thanks, then what happens next (one after another)
      moment("orderPlaced", { text, ms: 14000 });
      moment("orderThanks", { queue: true, bubble: false });
      moment("orderNext", { queue: true, bubble: false });
      if (stateRef.current.silent) sfx("yay");
    };
    window.addEventListener("ph:order-placed", onOrder);
    return () => window.removeEventListener("ph:order-placed", onOrder);
  }, [ready, closed, sfx, moment]);

  // greeting (once per visit; not on product/order pages, which have their own messages)
  useEffect(() => {
    if (!ready || closed || hiddenRoute || productPage || pathname.startsWith("/order/") || pathname === "/cart") return;
    let greeted = false;
    try {
      greeted = sessionStorage.getItem("ph-barkat-hi") === "1";
    } catch {}
    if (greeted && (pathname !== "/" || saidThisVisit("welcome") || saidThisVisit("welcomeBack"))) return;
    const t = setTimeout(() => {
      try {
        sessionStorage.setItem("ph-barkat-hi", "1");
      } catch {}
      // the home page gets his recorded welcome (once a visit): "welcome back" for someone who has been before
      if (pathname === "/") {
        let back = false;
        try {
          back = localStorage.getItem(VISITED) === "1";
          localStorage.setItem(VISITED, "1");
        } catch {}
        if (moment(back ? "welcomeBack" : "welcome")) return;
      }
      if (greeted) return;
      act("wave", 3200);
      say(line("greet", stateRef.current.lang));
    }, 1200);
    return () => clearTimeout(t);
  }, [ready, closed, hiddenRoute, productPage, pathname, act, say, moment]);

  // pages with a line of their own (once a visit each)
  useEffect(() => {
    if (!ready || closed || hiddenRoute) return;
    const page: Partial<Record<string, MomentKey>> = { "/shop": "shop", "/about": "about", "/contact": "contact", "/faq": "faq", "/track": "track" };
    const k = page[pathname];
    if (!k) return;
    const t = setTimeout(() => moment(k), 1200);
    return () => clearTimeout(t);
  }, [ready, closed, hiddenRoute, pathname, moment]);

  // coupon applied (a discount appears)
  useEffect(() => {
    const un = useCart.subscribe((s, prev) => {
      if (s.couponPercent > 0 && s.couponPercent !== prev.couponPercent) moment("coupon");
    });
    return un;
  }, [moment]);

  // wishlist: one item saved or removed (not a whole list loaded at sign-in)
  useEffect(() => {
    let armed = false;
    const arm = () => setTimeout(() => (armed = true), 400);
    if (useWishlist.persist?.hasHydrated()) arm();
    const unHyd = useWishlist.persist?.onFinishHydration(arm);
    const un = useWishlist.subscribe((s, prev) => {
      if (!armed) return;
      const d = s.ids.length - prev.ids.length;
      if (d === 1) moment("wishAdd");
      else if (d === -1) moment("wishRemove");
    });
    return () => {
      un();
      unHyd?.();
    };
  }, [moment]);

  // Esc closes the panel
  useEffect(() => {
    if (!panel) return;
    const on = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setPanel(false);
      moment("close", { bubble: false });
    };
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  }, [panel, moment]);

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
    if (!moment("question", { bubble: false })) act("think", 900);
    setTimeout(() => {
      const viewed = viewing ? products.find((x) => x.id === viewing.productId) : undefined;
      const a = answer(t, products, lang, viewed);
      setChat((c) => [...c, { from: "uncle", text: a.text, link: a.link }]);
      act("thumbs", 1800);
    }, 600);
  };

  const close = () => {
    setPanel(false);
    setBubble(null);
    setClosed(true);
    try {
      sessionStorage.setItem(CLOSED, "1");
    } catch {}
  };
  const toggleMute = () => {
    setMuted((m) => {
      // turning the voice on: his introduction (or, if heard already, his happy line) so it is clear it works
      if (m) setTimeout(() => moment("soundOn", { bubble: false }), 80);
      return !m;
    });
  };
  const minimize = () => {
    setPanel(false);
    setBubble(null);
    setMinimized(true);
    moment("close", { bubble: false });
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
      <button type="button" onClick={() => {
          setLang((l) => (l === "en" ? "ur" : "en"));
          moment("language", { bubble: false });
        }} className="flex h-7 items-center gap-1 rounded-full px-2 text-[11px] font-bold text-forest-900/80 hover:bg-forest-900/10" aria-label={lang === "en" ? "Switch to Roman Urdu" : "Switch to English"} title={lang === "en" ? "Roman Urdu" : "English"}>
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
      <div className={pos}>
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
      <motion.div ref={wrapRef} className={pos} initial={reduce ? false : { opacity: 0, y: 60, scale: 0.6 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ type: "spring", stiffness: 260, damping: 18, delay: 0.5 }}>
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
        <div className={cn("group relative transition-all duration-500 ease-[var(--ease-out-expo)]", peek && !panel && !bubble && "origin-bottom-right translate-x-[18%] scale-[0.72]")} data-testid="barkat-body" data-peek={peek && !panel && !bubble ? "1" : undefined}>
          <button
            ref={charRef}
            type="button"
            onClick={() => {
              const opening = !panel;
              setPanel(opening);
              setBubble(null);
              if (!moment(opening ? "open" : "close", { bubble: false })) act("wave", 1600);
            }}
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
                <div className={cn("absolute inset-0", !reduce && "barkat-bob")}>
                  <div ref={voiceRef} className="absolute inset-0 origin-bottom" data-testid="barkat-voice" data-talking={talking ?? undefined}>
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
      </motion.div>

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
            data-barkat-ignore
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
                <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => {
                  setTab(k);
                  // advice tab: his atta / ghee suggestion, when that is what he is suggesting
                  if (k === "mashwara" && tab !== k) {
                    const sv = suggestionVoice(products, lines, lang, viewed?.id);
                    if (sv) moment(sv, { bubble: false });
                  }
                }} className={cn("flex flex-1 items-center justify-center gap-1.5 rounded-full py-1.5 text-xs font-bold transition", tab === k ? "bg-forest-800 text-cream-50" : "text-forest-900/70 hover:bg-forest-900/5")}>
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
                    <p className="rounded-2xl bg-gold-100/70 p-3 text-forest-900">{line("empty", lang).text}</p>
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
                          <button key={k} type="button" role="radio" aria-checked={delivery === k} onClick={() => {
                            if (delivery !== k) moment(k === "express" ? "express" : "standard", { bubble: false });
                            setDelivery(k);
                          }} className={cn("rounded-xl border p-2 text-left text-[11px] transition", delivery === k ? "border-forest-800 bg-forest-800 text-cream-50" : "border-forest-900/15 hover:border-forest-700")}>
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
