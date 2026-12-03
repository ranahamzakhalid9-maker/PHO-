"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { Heart, Search, ShoppingBag, Truck, Menu, Leaf, Headset } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import { Logo } from "./Logo";
import { Barkat } from "./Barkat";
import { useCart } from "@/store/cart";
import { useWishlist } from "@/store/wishlist";
import { useHydrated } from "@/lib/hooks";
import { cn } from "@/lib/utils";
import { SearchOverlay } from "./SearchOverlay";
import { MobileMenu } from "./MobileMenu";
import { CartDrawer } from "./CartDrawer";

export const NAV = [
  { label: "Shop", href: "/shop" },
  { label: "Categories", href: "/categories" },
  { label: "Our Story", href: "/about" },
  { label: "Reviews", href: "/#reviews" },
  { label: "FAQ", href: "/faq" },
  { label: "Contact", href: "/contact" },
];

function RollLink({ href, label, active, dark }: { href: string; label: string; active: boolean; dark: boolean }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "group relative inline-flex h-9 items-center overflow-hidden rounded-full px-3.5 text-[13px] font-semibold tracking-wide transition-colors",
        dark ? "text-cream-50/85 hover:text-cream-50" : "text-forest-900/75 hover:text-forest-900",
        active && (dark ? "text-cream-50" : "text-forest-900"),
      )}
    >
      <span className="relative block overflow-hidden">
        <span className="block transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:-translate-y-full">{label}</span>
        <span aria-hidden className="absolute inset-0 block translate-y-full text-gold-500 transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:translate-y-0">
          {label}
        </span>
      </span>
      {active && <motion.span layoutId="nav-dot" className="absolute bottom-0.5 left-1/2 size-1 -translate-x-1/2 rounded-full bg-gold-500" />}
    </Link>
  );
}

export function Navbar() {
  const pathname = usePathname();
  const hydrated = useHydrated();
  const count = useCart((s) => s.lines.reduce((a, l) => a + l.quantity, 0));
  const openDrawer = useCart((s) => s.openDrawer);
  const wish = useWishlist((s) => s.ids.length);
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const { scrollY } = useScroll();
  const { content } = useStore();

  const dark = false;

  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setScrolled(y > 40);
    setHidden(y > 400 && y > prev && !menuOpen);
  });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => setMenuOpen(false), [pathname]);

  if (pathname.startsWith("/admin")) return null;

  const iconBtn = "relative grid size-10 sm:size-11 place-items-center rounded-full transition-colors hover:bg-forest-900/[0.06]";

  return (
    <>
      <motion.header
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: hidden ? -110 : 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        data-story-hide
        className="fixed inset-x-0 top-0 z-50"
      >
        {/* top announcement bar */}
        <motion.div
          initial={false}
          animate={{ height: scrolled ? 0 : "auto", opacity: scrolled ? 0 : 1 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="overflow-hidden bg-forest-900 text-cream-50"
        >
          <div className="mx-auto flex max-w-[1320px] items-center justify-between gap-3 px-4 py-2 text-[11px] font-semibold md:px-6 md:text-[13px]">
            <p className="flex min-w-0 items-center gap-2">
              <Leaf className="size-3.5 shrink-0 text-sage-400" />
              <span className="truncate">{content.announcement}</span>
              <span className="mx-2 hidden h-4 w-px bg-white/25 lg:block" />
              <span className="hidden items-center gap-2 lg:flex"><Leaf className="size-3.5 text-sage-400" />Pure · Natural · Healthy</span>
            </p>
            <div className="hidden shrink-0 items-center gap-5 sm:flex">
              <Link href="/track" className="flex items-center gap-1.5 hover:text-gold-300"><Truck className="size-4" />Track Order</Link>
              <Link href="/contact" className="flex items-center gap-1.5 hover:text-gold-300"><Headset className="size-4" />Contact Us</Link>
            </div>
          </div>
        </motion.div>
        <div className="px-3 pt-3 md:px-6 md:pt-4">
        <nav
          aria-label="Main"
          className={cn(
            "mx-auto flex h-16 max-w-[1320px] items-center justify-between rounded-full pl-3 pr-1.5 transition-all duration-500 sm:pl-4 sm:pr-2 md:h-[68px] md:pl-5",
            scrolled || pathname !== "/" ? "border border-forest-900/10 bg-cream-50/80 shadow-[0_10px_40px_-18px_rgba(16,33,26,0.35)] backdrop-blur-xl" : "bg-transparent",
          )}
        >
          <Logo priority />
          <ul className="hidden items-center gap-0.5 lg:flex">
            {NAV.map((n) => (
              <li key={n.href}>
                <RollLink href={n.href} label={n.label} active={pathname.startsWith(n.href)} dark={dark} />
              </li>
            ))}
          </ul>
          <div className="flex shrink-0 items-center gap-0 text-forest-900 sm:gap-0.5">
            <button type="button" onClick={() => setSearchOpen(true)} className={iconBtn} aria-label="Search products (Ctrl+K)">
              <Search className="size-[19px]" />
            </button>
            <Link href="/wishlist" className={cn(iconBtn, "hidden sm:grid")} aria-label={`Wishlist (${hydrated ? wish : 0} items)`}>
              <Heart className="size-[19px]" />
              {hydrated && wish > 0 && <span className="absolute right-1.5 top-1.5 size-2 rounded-full bg-gold-500" />}
            </Link>
            <Link href="/track" className={cn(iconBtn, "hidden sm:grid")} aria-label="Track your order" title="Track order">
              <Truck className="size-[19px]" />
            </Link>
            <Barkat />
            <button
              type="button"
              onClick={() => openDrawer(true)}
              className="relative flex h-10 shrink-0 items-center gap-1.5 rounded-full bg-forest-800 pl-3 pr-2 text-cream-50 sm:h-11 sm:gap-2 sm:pl-4 sm:pr-3 transition-colors hover:bg-forest-700"
              aria-label={`Open cart (${hydrated ? count : 0} items)`}
            >
              <ShoppingBag className="size-[18px]" />
              <span className="relative grid h-6 min-w-6 place-items-center overflow-hidden rounded-full bg-gold-400 px-1.5 text-[11px] font-extrabold text-forest-950">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span key={hydrated ? count : 0} initial={{ y: 14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -14, opacity: 0 }} transition={{ duration: 0.35 }}>
                    {hydrated ? count : 0}
                  </motion.span>
                </AnimatePresence>
              </span>
            </button>
            <button type="button" onClick={() => setMenuOpen(true)} className={cn(iconBtn, "lg:hidden")} aria-label="Open menu" aria-expanded={menuOpen}>
              <Menu className="size-5" />
            </button>
          </div>
        </nav>
        </div>
      </motion.header>
      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
      <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} />
      <CartDrawer />
    </>
  );
}
