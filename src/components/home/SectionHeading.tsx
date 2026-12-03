"use client";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";

export function SectionHeading({ eyebrow, title, kicker, id, light = false, className, align = "left" }: { eyebrow: string; title: string; kicker?: string; id?: string; light?: boolean; className?: string; align?: "left" | "center" }) {
  const words = title.split(" ");
  return (
    <div className={cn("flex flex-col gap-6 md:flex-row md:items-end md:justify-between", align === "center" && "items-center text-center md:flex-col md:items-center", className)}>
      <div>
        <motion.p initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8 }} className={cn("eyebrow mb-5 inline-flex items-center gap-2.5 rounded-full px-3.5 py-1.5", light ? "bg-white/10 text-gold-300" : "bg-gold-100 text-earth-700 ring-1 ring-gold-300/70", align === "center" && "justify-center")}>
          <span className={cn("size-1.5 rounded-full", light ? "bg-gold-400" : "bg-earth-500")} />
          {eyebrow}
        </motion.p>
        <h2 id={id} className={cn("font-display text-[clamp(2.5rem,6vw,5.2rem)] font-medium leading-[0.95] tracking-[-0.035em]", light ? "text-cream-50" : "text-forest-900")}>
          {words.map((w, i) => (
            <span key={i} className="inline-block overflow-hidden pb-[0.08em] align-bottom">
              <motion.span className={cn("inline-block", i === words.length - 1 && words.length > 1 && (light ? "bg-gradient-to-r from-gold-300 via-gold-400 to-cream-100 bg-clip-text italic text-transparent" : "bg-gradient-to-r from-forest-600 via-sage-500 to-gold-500 bg-clip-text pr-[0.06em] italic text-transparent"))} initial={{ y: "105%" }} whileInView={{ y: 0 }} viewport={{ once: true, margin: "-40px" }} transition={{ duration: 0.9, delay: i * 0.07, ease: [0.16, 1, 0.3, 1] }}>
                {w}
                {i < words.length - 1 ? " " : ""}
              </motion.span>
            </span>
          ))}
        </h2>
      </div>
      {kicker && <p className={cn("max-w-xs text-sm", light ? "text-cream-50/70" : "text-muted")}>{kicker}</p>}
    </div>
  );
}
