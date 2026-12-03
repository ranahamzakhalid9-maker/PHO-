"use client";
/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

export const ADDED_EVENT = "ph:added";
export type AddedDetail = { image?: string; name?: string };

/** Fire from anywhere when something goes into the basket. */
export function announceAdded(detail: AddedDetail) {
  if (typeof window !== "undefined") window.dispatchEvent(new CustomEvent<AddedDetail>(ADDED_EVENT, { detail }));
}

/**
 * Barkat Uncle: the shop's helper who stands beside the basket.
 * When something is added he lifts it up and drops it into the basket.
 */
export function Barkat() {
  const reduce = useReducedMotion();
  const [job, setJob] = useState<{ key: number; image?: string } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    const on = (e: Event) => {
      const d = (e as CustomEvent<AddedDetail>).detail ?? {};
      clearTimeout(timer.current);
      setJob({ key: Date.now(), image: d.image });
      timer.current = setTimeout(() => setJob(null), 2200);
    };
    window.addEventListener(ADDED_EVENT, on);
    return () => { window.removeEventListener(ADDED_EVENT, on); clearTimeout(timer.current); };
  }, []);

  const lifting = !!job;
  const arm = (side: -1 | 1) => ({
    rest: { rotate: side * 8 },
    lift: { rotate: reduce ? side * 8 : [side * 8, side * -150, side * -150, side * 20, side * 8], transition: { duration: 1.4, times: [0, 0.25, 0.55, 0.8, 1] } },
  });

  return (
    <div className="relative h-11 w-9 shrink-0 md:h-[52px] md:w-11" aria-hidden="true" title="Barkat Uncle">
      {/* speech bubble */}
      <AnimatePresence>
        {job && (
          <motion.span
            key={`b${job.key}`}
            initial={{ opacity: 0, y: -4, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ delay: 0.9, duration: 0.25 }}
            className="pointer-events-none absolute left-1/2 top-full z-20 mt-1 -translate-x-1/2 whitespace-nowrap rounded-full bg-forest-900 px-2.5 py-1 text-[10px] font-bold text-gold-300 shadow-lg"
          >
            Barkat ne daal diya!
          </motion.span>
        )}
      </AnimatePresence>

      {/* the product he carries */}
      <AnimatePresence>
        {job && !reduce && (
          <motion.span
            key={`p${job.key}`}
            className="pointer-events-none absolute left-1/2 top-0 z-10 -ml-3 size-6 overflow-hidden rounded-md border-2 border-white bg-cream-100 shadow-md md:-ml-3.5 md:size-7"
            initial={{ y: 26, opacity: 0, scale: 0.4 }}
            animate={{ y: [26, -14, -14, -2], x: [0, 0, 0, 46], opacity: [0, 1, 1, 0], scale: [0.4, 1, 1, 0.35], rotate: [0, -6, 6, 25] }}
            transition={{ duration: 1.4, times: [0, 0.25, 0.55, 1], ease: "easeInOut" }}
          >
            {job.image ? <img src={job.image} alt="" className="size-full object-cover" /> : <span className="block size-full bg-gold-400" />}
          </motion.span>
        )}
      </AnimatePresence>

      <motion.svg
        viewBox="0 0 60 72"
        className="absolute inset-0 size-full overflow-visible"
        animate={lifting && !reduce ? { y: [0, 2, -3, 0] } : { y: [0, -0.8, 0] }}
        transition={lifting ? { duration: 1.4 } : { duration: 3, repeat: Infinity, ease: "easeInOut" }}
      >
        {/* shalwar + feet */}
        <path d="M21 56 h8 v12 h-8z M31 56 h8 v12 h-8z" fill="#f3ead6" />
        <ellipse cx="25" cy="69.5" rx="5" ry="2" fill="#4a3523" />
        <ellipse cx="35" cy="69.5" rx="5" ry="2" fill="#4a3523" />
        {/* arms (behind body) */}
        <motion.g style={{ originX: "17px", originY: "36px" }} variants={arm(1)} initial="rest" animate={lifting ? "lift" : "rest"}>
          <rect x="12" y="34" width="8" height="19" rx="4" fill="#244634" />
          <circle cx="16" cy="54" r="3.4" fill="#c8946a" />
        </motion.g>
        <motion.g style={{ originX: "43px", originY: "36px" }} variants={arm(-1)} initial="rest" animate={lifting ? "lift" : "rest"}>
          <rect x="40" y="34" width="8" height="19" rx="4" fill="#244634" />
          <circle cx="44" cy="54" r="3.4" fill="#c8946a" />
        </motion.g>
        {/* kurta */}
        <path d="M18 34 Q30 28 42 34 L44 60 Q30 63 16 60 Z" fill="#2d5a3d" />
        {/* waistcoat (sadri) */}
        <path d="M18 34 Q23 31 27 31 L27 58 Q21 58 16.5 57 Z M42 34 Q37 31 33 31 L33 58 Q39 58 43.5 57 Z" fill="#7a5230" />
        <circle cx="30" cy="40" r="0.9" fill="#e9d39b" /><circle cx="30" cy="45" r="0.9" fill="#e9d39b" /><circle cx="30" cy="50" r="0.9" fill="#e9d39b" />
        {/* neck + head */}
        <rect x="26.5" y="25" width="7" height="7" rx="2" fill="#b88459" />
        <circle cx="30" cy="18" r="10.5" fill="#c8946a" />
        <circle cx="19.6" cy="19" r="2" fill="#b88459" /><circle cx="40.4" cy="19" r="2" fill="#b88459" />
        {/* white beard */}
        <path d="M20.5 19 Q21 31 30 33 Q39 31 39.5 19 Q37 25 30 25.5 Q23 25 20.5 19 Z" fill="#f4f1ea" />
        <path d="M25.5 23.6 Q30 21.6 34.5 23.6 Q30 25 25.5 23.6 Z" fill="#e6e1d6" />
        {/* eyes, brows, smile */}
        <motion.g animate={{ scaleY: [1, 1, 0.1, 1] }} transition={{ duration: 4, repeat: Infinity, times: [0, 0.9, 0.95, 1] }} style={{ originY: "17px" }}>
          <circle cx="26" cy="17" r="1.25" fill="#2b1d12" /><circle cx="34" cy="17" r="1.25" fill="#2b1d12" />
        </motion.g>
        <path d="M23.5 13.8 q2.5 -1.4 5 0 M31.5 13.8 q2.5 -1.4 5 0" stroke="#e8e4da" strokeWidth="1.3" fill="none" strokeLinecap="round" />
        <path d="M27.5 26.4 q2.5 1.6 5 0" stroke="#8a5a3c" strokeWidth="1.1" fill="none" strokeLinecap="round" />
        <circle cx="30" cy="20.5" r="1.3" fill="#b07c55" />
        {/* white topi */}
        <path d="M19.5 12 Q20 3.5 30 3.2 Q40 3.5 40.5 12 Q30 9.5 19.5 12 Z" fill="#fbf8f0" />
        <path d="M19.5 12 Q30 9.5 40.5 12" stroke="#e2dccd" strokeWidth="1" fill="none" />
        <path d="M23 8.5 l2 -1.5 2 1.5 2 -1.5 2 1.5 2 -1.5 2 1.5 2 -1.5" stroke="#d9ceb2" strokeWidth="0.7" fill="none" />
      </motion.svg>
    </div>
  );
}
