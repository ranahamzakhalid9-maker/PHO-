"use client";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";

export function SectionHeading({ eyebrow, title, kicker, id, light = false, className, align = "left" }: { eyebrow: string; title: string; kicker?: string; id?: string; light?: boolean; className?: string; align?: "left" | "center" }) {
  const words = title.split(" ");
  return (
    <div className={cn("flex flex-col gap-6 md:flex-row md:items-end md:justify-between", align === "center" && "items-center text-center md:flex-col md:items-center", className)}>
      <div>
        <motion.p initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.8 }} className={cn("eyebrow mb-5 flex items-center gap-3", light ? "text-gold-300" : "text-sage-500", align === "center" && "justify-center")}>
          <span className={cn("h-px w-8", light ? "bg-gold-300" : "bg-sage-500")} />
          {eyebrow}
        </motion.p>
        <h2 id={id} className={cn("font-display text-[clamp(2.5rem,6vw,5.2rem)] font-medium leading-[0.95] tracking-[-0.035em]", light ? "text-cream-50" : "text-forest-900")}>
          {words.map((w, i) => (
            <span key={i} className="inline-block overflow-hidden pb-[0.08em] align-bottom">
              <motion.span className="inline-block" initial={{ y: "105%" }} whileInView={{ y: 0 }} viewport={{ once: true, margin: "-40px" }} transition={{ duration: 0.9, delay: i * 0.07, ease: [0.16, 1, 0.3, 1] }}>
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
