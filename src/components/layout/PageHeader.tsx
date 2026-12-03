"use client";
import Link from "next/link";
import { motion } from "motion/react";
import { ChevronRight } from "lucide-react";
import type { ReactNode } from "react";

export function PageHeader({ eyebrow, title, intro, crumbs = [], children }: { eyebrow?: string; title: string; intro?: string; crumbs?: { label: string; href?: string }[]; children?: ReactNode }) {
  const words = title.split(" ");
  return (
    <header className="relative overflow-hidden bg-cream-100 pb-14 pt-32 md:pb-20 md:pt-44">
      <div className="grain absolute inset-0 overflow-hidden" />
      <div className="pointer-events-none absolute -right-24 -top-24 size-96 rounded-full bg-sage-300/50 blur-[100px]" />
      <div className="container-x relative">
        <nav aria-label="Breadcrumb" className="mb-6">
          <ol className="flex flex-wrap items-center gap-1.5 text-xs font-semibold text-muted">
            <li><Link href="/" className="hover:text-forest-800">Home</Link></li>
            {crumbs.map((c) => (
              <li key={c.label} className="flex items-center gap-1.5">
                <ChevronRight className="size-3.5" />
                {c.href ? <Link href={c.href} className="hover:text-forest-800">{c.label}</Link> : <span aria-current="page" className="text-forest-800">{c.label}</span>}
              </li>
            ))}
          </ol>
        </nav>
        {eyebrow && <p className="eyebrow mb-4 text-sage-500">{eyebrow}</p>}
        <h1 className="font-display text-[clamp(2.8rem,7vw,6.5rem)] font-medium leading-[0.92] tracking-[-0.04em] text-forest-900">
          {words.map((w, i) => (
            <span key={i} className="inline-block overflow-hidden pb-[0.08em] align-bottom">
              <motion.span className="inline-block" initial={{ y: "105%" }} animate={{ y: 0 }} transition={{ duration: 1, delay: 0.1 + i * 0.07, ease: [0.16, 1, 0.3, 1] }}>
                {w}{i < words.length - 1 ? " " : ""}
              </motion.span>
            </span>
          ))}
        </h1>
        {intro && (
          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4, duration: 0.8 }} className="mt-6 max-w-2xl text-[15px] leading-relaxed text-muted md:text-lg">
            {intro}
          </motion.p>
        )}
        {children}
      </div>
    </header>
  );
}
