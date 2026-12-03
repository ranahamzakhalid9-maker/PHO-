"use client";
/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

export const ADDED_EVENT = "ph:added";
type Point = { x: number; y: number };
export type AddedDetail = { image?: string; name?: string; from?: Point };

/** Fire from anywhere when something goes into the basket. Uses the clicked button's position as the pick-up point. */
export function announceAdded(detail: AddedDetail) {
  if (typeof window === "undefined") return;
  let from = detail.from;
  if (!from) {
    const el = document.activeElement as HTMLElement | null;
    const r = el && el !== document.body ? el.getBoundingClientRect() : null;
    if (r && r.width && r.bottom > 0 && r.top < window.innerHeight) from = { x: r.left + r.width / 2, y: r.top };
  }
  window.dispatchEvent(new CustomEvent<AddedDetail>(ADDED_EVENT, { detail: { ...detail, from } }));
}

const DUR = 2.6; // full trip: walk down, pick up, walk back, drop in basket
const T = [0, 0.3, 0.48, 0.8, 1];

/** The uncle himself (white topi, white beard, green kurta, brown sadri). `arms` = rotation keyframes for lifting. */
function Figure({ arms, armTimes, armDur }: { arms?: number[]; armTimes?: number[]; armDur?: number }) {
  const arm = (side: 1 | -1) =>
    arms ? { rotate: arms.map((a) => a * side), transition: { duration: armDur, times: armTimes } } : { rotate: side * 8 };
  return (
    <svg viewBox="0 0 60 72" className="absolute inset-0 size-full overflow-visible">
      <path d="M21 56 h8 v12 h-8z M31 56 h8 v12 h-8z" fill="#f3ead6" />
      <ellipse cx="25" cy="69.5" rx="5" ry="2" fill="#4a3523" />
      <ellipse cx="35" cy="69.5" rx="5" ry="2" fill="#4a3523" />
      <motion.g style={{ transformBox: "view-box", transformOrigin: "17px 36px" }} initial={{ rotate: 8 }} animate={arm(1)}>
        <rect x="12" y="34" width="8" height="19" rx="4" fill="#244634" />
        <circle cx="16" cy="54" r="3.4" fill="#c8946a" />
      </motion.g>
      <motion.g style={{ transformBox: "view-box", transformOrigin: "43px 36px" }} initial={{ rotate: -8 }} animate={arm(-1)}>
        <rect x="40" y="34" width="8" height="19" rx="4" fill="#244634" />
        <circle cx="44" cy="54" r="3.4" fill="#c8946a" />
      </motion.g>
      <path d="M18 34 Q30 28 42 34 L44 60 Q30 63 16 60 Z" fill="#2d5a3d" />
      <path d="M18 34 Q23 31 27 31 L27 58 Q21 58 16.5 57 Z M42 34 Q37 31 33 31 L33 58 Q39 58 43.5 57 Z" fill="#7a5230" />
      <circle cx="30" cy="40" r="0.9" fill="#e9d39b" /><circle cx="30" cy="45" r="0.9" fill="#e9d39b" /><circle cx="30" cy="50" r="0.9" fill="#e9d39b" />
      <rect x="26.5" y="25" width="7" height="7" rx="2" fill="#b88459" />
      <circle cx="30" cy="18" r="10.5" fill="#c8946a" />
      <circle cx="19.6" cy="19" r="2" fill="#b88459" /><circle cx="40.4" cy="19" r="2" fill="#b88459" />
      <path d="M20.5 19 Q21 31 30 33 Q39 31 39.5 19 Q37 25 30 25.5 Q23 25 20.5 19 Z" fill="#f4f1ea" />
      <path d="M25.5 23.6 Q30 21.6 34.5 23.6 Q30 25 25.5 23.6 Z" fill="#e6e1d6" />
      <motion.g animate={{ scaleY: [1, 1, 0.1, 1] }} transition={{ duration: 4, repeat: Infinity, times: [0, 0.9, 0.95, 1] }} style={{ transformBox: "view-box", transformOrigin: "30px 17px" }}>
        <circle cx="26" cy="17" r="1.25" fill="#2b1d12" /><circle cx="34" cy="17" r="1.25" fill="#2b1d12" />
      </motion.g>
      <path d="M23.5 13.8 q2.5 -1.4 5 0 M31.5 13.8 q2.5 -1.4 5 0" stroke="#e8e4da" strokeWidth="1.3" fill="none" strokeLinecap="round" />
      <path d="M27.5 26.4 q2.5 1.6 5 0" stroke="#8a5a3c" strokeWidth="1.1" fill="none" strokeLinecap="round" />
      <circle cx="30" cy="20.5" r="1.3" fill="#b07c55" />
      <path d="M19.5 12 Q20 3.5 30 3.2 Q40 3.5 40.5 12 Q30 9.5 19.5 12 Z" fill="#fbf8f0" />
      <path d="M19.5 12 Q30 9.5 40.5 12" stroke="#e2dccd" strokeWidth="1" fill="none" />
      <path d="M23 8.5 l2 -1.5 2 1.5 2 -1.5 2 1.5 2 -1.5" stroke="#d9ceb2" strokeWidth="0.7" fill="none" />
    </svg>
  );
}

type Job = { key: number; image?: string; home: DOMRect; from: Point | null };

/**
 * Barkat Uncle stands beside the basket. When something is added he walks down to
 * where the button was pressed, picks the product up, carries it back and drops it in the basket.
 */
export function Barkat() {
  const reduce = useReducedMotion();
  const [job, setJob] = useState<Job | null>(null);
  const [said, setSaid] = useState(0);
  const spot = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const timer2 = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    const on = (e: Event) => {
      const d = (e as CustomEvent<AddedDetail>).detail ?? {};
      const home = spot.current?.getBoundingClientRect();
      clearTimeout(timer.current); clearTimeout(timer2.current);
      const travel = !reduce && !!home && home.width > 0;
      if (travel) {
        const from = d.from ?? { x: window.innerWidth / 2, y: window.innerHeight * 0.6 };
        setJob({ key: Date.now(), image: d.image, home: home!, from });
        timer.current = setTimeout(() => setJob(null), DUR * 1000);
        timer2.current = setTimeout(() => setSaid(Date.now()), DUR * 1000 - 300);
      } else setSaid(Date.now());
    };
    window.addEventListener(ADDED_EVENT, on);
    return () => { window.removeEventListener(ADDED_EVENT, on); clearTimeout(timer.current); clearTimeout(timer2.current); };
  }, [reduce]);

  useEffect(() => {
    if (!said) return;
    const t = setTimeout(() => setSaid(0), 1800);
    return () => clearTimeout(t);
  }, [said]);

  let trip: React.ReactNode = null;
  if (job?.from && typeof document !== "undefined") {
    const { home } = job;
    const w = home.width * 1.35, h = home.height * 1.35; // a bit bigger while walking so he is easy to see
    const hx = home.left + home.width / 2 - w / 2, hy = home.bottom - h;
    const sx = Math.min(Math.max(job.from.x - w / 2, 8), window.innerWidth - w - 8);
    const sy = Math.min(Math.max(job.from.y - h, 8), window.innerHeight - h - 8);
    const facing = sx < hx ? -1 : 1;
    trip = createPortal(
      <motion.div
        key={job.key}
        className="pointer-events-none fixed left-0 top-0 z-[60]"
        style={{ width: w, height: h }}
        initial={{ x: hx, y: hy, opacity: 1 }}
        animate={{ x: [hx, sx, sx, hx, hx], y: [hy, sy, sy, hy, hy] }}
        transition={{ duration: DUR, times: T, ease: "easeInOut" }}
      >
        {/* walking bob + lean */}
        <motion.div
          className="absolute inset-0"
          animate={{ y: [0, -4, 0, -4, 0, 0, -4, 0, -4, 0, 0], rotate: [0, facing * 6, 0, facing * 6, 0, 0, -facing * 6, 0, -facing * 6, 0, 0] }}
          transition={{ duration: DUR, times: [0, 0.07, 0.15, 0.22, 0.3, 0.48, 0.56, 0.64, 0.72, 0.8, 1] }}
        >
          <Figure arms={[8, 8, -150, -150, -150, 20, 8]} armTimes={[0, 0.36, 0.44, 0.8, 0.86, 0.94, 1]} armDur={DUR} />
        </motion.div>
        {/* the product: picked up at the button, held overhead, dropped into the basket */}
        <motion.span
          className="absolute left-1/2 top-0 -ml-4 size-8 overflow-hidden rounded-md border-2 border-white bg-cream-100 shadow-lg"
          initial={{ opacity: 0 }}
          animate={{
            opacity: [0, 0, 1, 1, 1, 0],
            y: [h * 0.7, h * 0.7, -14, -14, -4, 6],
            x: [0, 0, 0, 0, w * 0.6 + 20, w * 0.6 + 24],
            scale: [0.6, 0.6, 1, 1, 0.8, 0.35],
            rotate: [0, 0, -6, 6, 15, 25],
          }}
          transition={{ duration: DUR, times: [0, 0.38, 0.46, 0.8, 0.92, 1], ease: "easeInOut" }}
        >
          {job.image ? <img src={job.image} alt="" className="size-full object-cover" /> : <span className="block size-full bg-gold-400" />}
        </motion.span>
      </motion.div>,
      document.body,
    );
  }

  return (
    <div ref={spot} className="relative h-11 w-9 shrink-0 md:h-[52px] md:w-11" aria-hidden="true" title="Barkat Uncle">
      <AnimatePresence>
        {said > 0 && (
          <motion.span
            key={`b${said}`}
            initial={{ opacity: 0, y: -4, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.25 }}
            className="pointer-events-none absolute left-1/2 top-full z-20 mt-1 -translate-x-1/2 whitespace-nowrap rounded-full bg-forest-900 px-2.5 py-1 text-[10px] font-bold text-gold-300 shadow-lg"
          >
            Barkat ne daal diya!
          </motion.span>
        )}
      </AnimatePresence>
      {/* stays at his post; hidden while he is out fetching */}
      <motion.div
        className="absolute inset-0"
        animate={job ? { opacity: 0 } : { opacity: 1, y: [0, -0.8, 0] }}
        transition={job ? { duration: 0.1 } : { opacity: { duration: 0.15 }, y: { duration: 3, repeat: Infinity, ease: "easeInOut" } }}
      >
        <Figure />
      </motion.div>
      {trip}
    </div>
  );
}
