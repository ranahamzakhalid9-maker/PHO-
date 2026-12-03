"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ArrowRight, Quote, Star } from "lucide-react";
import { TESTIMONIALS, WA_MESSAGES, BUSINESS } from "@/data/business";
import { waLink } from "@/lib/whatsapp";
import { useReducedMotionPref } from "@/lib/hooks";

export function Testimonials() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduced = useReducedMotionPref();
  const n = TESTIMONIALS.length;
  const t = TESTIMONIALS[i];

  useEffect(() => {
    if (paused || reduced) return;
    const id = setInterval(() => setI((x) => (x + 1) % n), 6500);
    return () => clearInterval(id);
  }, [paused, reduced, n]);

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-sage-100 via-sage-200/60 to-gold-100 py-24 md:py-36" aria-labelledby="t-title" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
      <div className="container-x grid grid-cols-1 gap-12 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <p className="eyebrow inline-flex items-center gap-2.5 rounded-full bg-white/70 px-3.5 py-1.5 text-forest-700 ring-1 ring-sage-300"><span className="size-1.5 rounded-full bg-sage-500" />Customer Feedback</p>
          <h2 id="t-title" className="mt-5 font-display text-5xl leading-[0.95] md:text-6xl">What Our Customers Say</h2>
          <p className="mt-5 max-w-xs text-sm text-muted">Experiences shared by homes across Islamabad and Rawalpindi.</p>
          <div className="mt-10 flex items-center gap-3">
            <button type="button" onClick={() => setI((x) => (x - 1 + n) % n)} className="grid size-14 place-items-center rounded-full border border-forest-900/20 transition-colors hover:bg-forest-900 hover:text-cream-50" aria-label="Previous testimonial"><ArrowLeft className="size-5" /></button>
            <button type="button" onClick={() => setI((x) => (x + 1) % n)} className="grid size-14 place-items-center rounded-full border border-forest-900/20 transition-colors hover:bg-forest-900 hover:text-cream-50" aria-label="Next testimonial"><ArrowRight className="size-5" /></button>
            <span className="ml-3 font-display text-lg tabular-nums text-muted">0{i + 1} / 0{n}</span>
          </div>
        </div>
        <div className="relative min-h-[360px] lg:col-span-8" aria-live="polite">
          <Quote className="absolute -left-2 -top-6 size-24 text-forest-900/[0.07]" />
          <AnimatePresence mode="wait">
            <motion.figure key={i} initial={{ opacity: 0, y: 30, filter: "blur(8px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} exit={{ opacity: 0, y: -20, filter: "blur(6px)" }} transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }} className="relative">
              <div className="flex gap-1 text-gold-500" aria-label={`${t.rating} out of 5 stars`}>
                {Array.from({ length: t.rating }).map((_, k) => <Star key={k} className="size-5 fill-current" />)}
              </div>
              <blockquote className="mt-6 font-display text-[clamp(1.6rem,3.2vw,2.8rem)] leading-[1.2] tracking-[-0.02em] text-forest-900">“{t.comment}”</blockquote>
              <figcaption className="mt-8 flex items-center gap-4">
                <span className="grid size-14 place-items-center rounded-full bg-forest-800 font-display text-xl text-gold-300">{t.name.replace("Dr. ", "")[0]}</span>
                <span>
                  <span className="block font-bold">{t.name}</span>
                  <span className="text-sm text-muted">{t.city}</span>
                </span>
              </figcaption>
            </motion.figure>
          </AnimatePresence>
          <div className="mt-10 flex gap-2">
            {TESTIMONIALS.map((_, k) => (
              <button key={k} type="button" onClick={() => setI(k)} aria-label={`Show testimonial ${k + 1}`} className="h-1.5 flex-1 overflow-hidden rounded-full bg-forest-900/10">
                {k === i && <motion.span className="block h-full bg-forest-800" initial={{ width: "0%" }} animate={{ width: paused || reduced ? "100%" : "100%" }} transition={{ duration: paused || reduced ? 0 : 6.5, ease: "linear" }} />}
                {k < i && <span className="block h-full w-full bg-forest-800/40" />}
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="container-x mt-24">
        <div className="flex flex-col items-start justify-between gap-6 rounded-[32px] bg-forest-900 p-8 text-cream-50 md:flex-row md:items-center md:p-12">
          <div>
            <p className="eyebrow text-gold-300">Instant WhatsApp Customer Support</p>
            <h3 className="mt-3 max-w-xl font-display text-3xl leading-tight md:text-4xl">Need Help or Prefer Direct WhatsApp Ordering?</h3>
            <p className="mt-3 max-w-xl text-sm text-cream-50/70">Have questions regarding chakki wheat varieties, grain nutrition, or delivery times in your city? Our friendly organic specialists are online to assist you.</p>
          </div>
          <a href={waLink(WA_MESSAGES.help)} target="_blank" rel="noopener noreferrer" className="btn btn-gold shrink-0">Chat on WhatsApp · {BUSINESS.phoneLocal}</a>
        </div>
      </div>
    </section>
  );
}
