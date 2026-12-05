"use client";
import { usePathname } from "next/navigation";
import Image from "next/image";
import { MapPin, Phone, Mail, Clock } from "lucide-react";
import { WordmarkRevealFooter } from "@/components/ui/wordmark-reveal-footer";
import { BUSINESS, WA_MESSAGES } from "@/data/business";
import { waLink } from "@/lib/whatsapp";

const WhatsAppIcon = (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M17.47 14.38c-.3-.15-1.75-.86-2.02-.96-.27-.1-.47-.15-.67.15-.2.3-.77.96-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.25-.46-2.38-1.47-.88-.79-1.47-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.06 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.48.71.31 1.26.49 1.69.63.71.22 1.36.19 1.87.12.57-.09 1.75-.72 2-1.41.25-.69.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35M12.05 21.5h-.01a9.4 9.4 0 0 1-4.79-1.31l-.34-.2-3.56.93.95-3.47-.22-.36a9.38 9.38 0 0 1-1.44-5.01c0-5.19 4.23-9.41 9.42-9.41 2.51 0 4.87.98 6.65 2.76a9.35 9.35 0 0 1 2.75 6.66c0 5.19-4.23 9.41-9.41 9.41m8.01-17.42A11.27 11.27 0 0 0 12.05.75C5.8.75.72 5.83.72 12.08c0 2 .52 3.95 1.52 5.66L.62 23.25l5.65-1.48a11.3 11.3 0 0 0 5.78 1.47h.01c6.24 0 11.32-5.08 11.33-11.33a11.26 11.26 0 0 0-3.33-8.03" />
  </svg>
);

export function Footer() {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) return null;

  return (
    <div
      className="relative overflow-hidden bg-forest-950"
      style={
        {
          "--color-background": "var(--color-forest-950)",
          "--color-foreground": "var(--color-cream-100)",
          "--color-muted-foreground": "rgb(236 227 207 / 0.6)",
          "--color-border": "rgb(236 227 207 / 0.14)",
        } as React.CSSProperties
      }
    >
      <div className="pointer-events-none absolute -top-40 left-1/2 h-80 w-[70%] -translate-x-1/2 rounded-full bg-forest-700/40 blur-[120px]" />
      <WordmarkRevealFooter
        wordmark="Pure Harvest"
        brand={{
          name: BUSINESS.name,
          mark: (
            <span className="relative block h-14 w-[150px] rounded-2xl bg-cream-50 px-3 py-2">
              <Image src="/images/brand/logo.webp" alt="" fill sizes="150px" className="object-contain p-1.5" />
            </span>
          ),
          blurb: BUSINESS.footerBlurb,
        }}
        contact={
          <ul className="mt-6 space-y-2.5 text-sm text-cream-100/80">
            <li className="flex gap-3"><MapPin className="mt-0.5 size-4 shrink-0 text-gold-400" />{BUSINESS.address}</li>
            <li className="flex gap-3"><Phone className="mt-0.5 size-4 shrink-0 text-gold-400" /><a href={waLink(WA_MESSAGES.general)} target="_blank" rel="noopener noreferrer" className="hover:text-gold-300">{BUSINESS.phoneLocal} (WhatsApp)</a></li>
            <li className="flex gap-3"><Mail className="mt-0.5 size-4 shrink-0 text-gold-400" /><a href={`mailto:${BUSINESS.email}`} className="hover:text-gold-300">{BUSINESS.email}</a></li>
            <li className="flex gap-3"><Clock className="mt-0.5 size-4 shrink-0 text-gold-400" />{BUSINESS.hours[0]}</li>
          </ul>
        }
        columns={[
          {
            title: "Shop",
            links: [
              { label: "All Products", href: "/shop" },
              { label: "Flour & Atta", href: "/shop?category=flour" },
              { label: "Flours, Grains & Daals", href: "/shop?category=flours-grains-daals" },
              { label: "Oils, Ghee & Sweeteners", href: "/shop?category=oils-ghee-sweeteners" },
              { label: "Spices & Seeds", href: "/shop?category=spices-seeds" },
              { label: "Categories", href: "/categories" },
              { label: "Wishlist", href: "/wishlist" },
            ],
          },
          {
            title: "Pure Harvest",
            links: [
              { label: "Our Story & Sourcing", href: "/about" },
              { label: "FAQ", href: "/faq" },
              { label: "Contact Us", href: "/contact" },
              { label: "Track Order", href: "/track" },
            ],
          },
          {
            title: "Policies",
            links: [
              { label: "Delivery", href: "/policies#delivery" },
              { label: "Payment", href: "/policies#payment" },
              { label: "Returns", href: "/policies#returns" },
              { label: "Privacy", href: "/policies#privacy" },
            ],
          },
        ]}
        status={{ label: `Delivering: ${BUSINESS.deliveryScope}`, tone: "ok" }}
        offices={[
          { city: "Islamabad", timeZone: "Asia/Karachi" },
          { city: "Rawalpindi", timeZone: "Asia/Karachi" },
        ]}
        newsletter={{
          label: "Join Our Newsletter",
          placeholder: "Enter your email",
          buttonLabel: "Subscribe",
          doneLabel: "Subscribed",
          onSubscribe: async (email) => {
            const { subscribeNewsletter } = await import("@/lib/catalog");
            await subscribeNewsletter(email);
          },
        }}
        socials={[{ label: "Chat with Pure Harvest on WhatsApp", href: waLink(WA_MESSAGES.general), icon: WhatsAppIcon }]}
        copyright={BUSINESS.copyright}
      />
    </div>
  );
}
