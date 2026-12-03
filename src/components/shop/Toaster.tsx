"use client";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { Check, X } from "lucide-react";
import { useToast } from "@/store/toast";

export function Toaster() {
  const { toasts, dismiss } = useToast();
  return (
    <div data-barkat-ignore className="pointer-events-none fixed inset-x-3 bottom-3 z-[90] flex flex-col items-end gap-2 md:inset-x-auto md:right-6 md:bottom-6" aria-live="polite" role="status">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            layout
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, x: 60 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-auto flex w-full items-center gap-3 rounded-3xl bg-forest-900 p-3 pr-4 text-cream-50 shadow-2xl md:w-[360px]"
          >
            {t.image ? (
              <span className="relative size-14 shrink-0 overflow-hidden rounded-2xl bg-cream-100">
                <Image src={t.image} alt="" fill sizes="56px" className="object-cover" />
              </span>
            ) : (
              <span className="grid size-10 place-items-center rounded-full bg-gold-400 text-forest-950"><Check className="size-5" /></span>
            )}
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold">{t.title}</p>
              {t.body && <p className="truncate text-xs text-cream-50/70">{t.body}</p>}
            </div>
            {t.action && (
              <Link href={t.action.href} onClick={() => dismiss(t.id)} className="rounded-full bg-gold-400 px-3 py-1.5 text-xs font-bold text-forest-950">
                {t.action.label}
              </Link>
            )}
            <button type="button" onClick={() => dismiss(t.id)} aria-label="Dismiss" className="text-cream-50/60 hover:text-cream-50"><X className="size-4" /></button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
