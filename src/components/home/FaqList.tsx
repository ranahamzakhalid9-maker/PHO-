"use client";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Plus } from "lucide-react";
import { FAQ } from "@/data/business";
import { cn } from "@/lib/utils";

export function FaqList() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <ul className="mx-auto max-w-4xl divide-y divide-forest-900/10 border-y border-forest-900/10">
      {FAQ.map((f, i) => {
        const isOpen = open === i;
        return (
          <li key={f.q}>
            <h3>
              <button type="button" aria-expanded={isOpen} aria-controls={`faq-${i}`} id={`faq-q-${i}`} onClick={() => setOpen(isOpen ? null : i)} className="group flex w-full items-center gap-6 py-7 text-left">
                <span className="font-display text-sm italic text-gold-500">{String(i + 1).padStart(2, "0")}</span>
                <span className="flex-1 font-display text-2xl leading-tight md:text-3xl">{f.q}</span>
                <span className={cn("grid size-11 shrink-0 place-items-center rounded-full border border-forest-900/15 transition-all duration-500", isOpen && "rotate-45 border-forest-800 bg-forest-800 text-cream-50")}><Plus className="size-5" /></span>
              </button>
            </h3>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div id={`faq-${i}`} role="region" aria-labelledby={`faq-q-${i}`} initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }} className="overflow-hidden">
                  <p className="whitespace-pre-line pb-8 pl-12 pr-4 text-[15px] leading-relaxed text-muted md:pr-20">{f.a}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </li>
        );
      })}
    </ul>
  );
}
