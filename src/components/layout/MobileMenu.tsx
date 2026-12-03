"use client";
import Link from "next/link";
import { useEffect } from "react";
import { AnimatePresence, motion } from "motion/react";
import { X, Heart, Truck, MessageCircle } from "lucide-react";
import { NAV } from "./Navbar";
import { BUSINESS, WA_MESSAGES } from "@/data/business";
import { waLink } from "@/lib/whatsapp";
import { getLenis } from "@/components/providers/SmoothScroll";

export function MobileMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  useEffect(() => {
    if (!open) return;
    getLenis()?.stop();
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      getLenis()?.start();
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  const links = [{ label: "Home", href: "/" }, ...NAV, { label: "Track Order", href: "/track" }];

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          className="fixed inset-0 z-[80] flex flex-col bg-forest-900 text-cream-50"
          initial={{ clipPath: "circle(0% at 92% 5%)" }}
          animate={{ clipPath: "circle(150% at 92% 5%)" }}
          exit={{ clipPath: "circle(0% at 92% 5%)" }}
          transition={{ duration: 0.7, ease: [0.65, 0, 0.35, 1] }}
          data-lenis-prevent
        >
          <div className="flex h-20 items-center justify-between px-5">
            <span className="eyebrow text-gold-400">Pure Harvest Organic</span>
            <button type="button" onClick={onClose} className="grid size-11 place-items-center rounded-full bg-white/10" aria-label="Close menu">
              <X className="size-5" />
            </button>
          </div>
          <nav className="flex-1 overflow-y-auto px-5" aria-label="Mobile">
            <ul>
              {links.map((l, i) => (
                <li key={l.href} className="overflow-hidden border-b border-white/10">
                  <motion.div initial={{ y: "100%" }} animate={{ y: 0 }} transition={{ delay: 0.25 + i * 0.06, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}>
                    <Link href={l.href} onClick={onClose} className="flex items-baseline justify-between py-4 font-display text-4xl">
                      {l.label}
                      <span className="text-xs font-sans text-cream-50/40">0{i + 1}</span>
                    </Link>
                  </motion.div>
                </li>
              ))}
            </ul>
          </nav>
          <motion.div className="grid grid-cols-3 gap-2 p-5" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}>
            <Link href="/wishlist" onClick={onClose} className="flex flex-col items-center gap-1 rounded-2xl bg-white/5 py-3 text-xs"><Heart className="size-5" />Wishlist</Link>
            <Link href="/track" onClick={onClose} className="flex flex-col items-center gap-1 rounded-2xl bg-white/5 py-3 text-xs"><Truck className="size-5" />Track order</Link>
            <a href={waLink(WA_MESSAGES.general)} target="_blank" rel="noopener noreferrer" className="flex flex-col items-center gap-1 rounded-2xl bg-gold-400 py-3 text-xs font-bold text-forest-950"><MessageCircle className="size-5" />WhatsApp</a>
          </motion.div>
          <p className="px-5 pb-6 text-center text-xs text-cream-50/50">{BUSINESS.phoneDisplay} · {BUSINESS.deliveryScope}</p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
