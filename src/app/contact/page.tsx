import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { ContactForm } from "@/components/home/ContactForm";
import { BUSINESS, WA_MESSAGES } from "@/data/business";
import { waLink } from "@/lib/whatsapp";
import { Clock, Mail, MapPin, Phone } from "lucide-react";

export const metadata: Metadata = {
  title: "Contact & WhatsApp Support (03065568146)",
  description: "We deliver exclusively across Islamabad & Rawalpindi. Reach Pure Harvest Organics directly via WhatsApp, phone or email.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  const items = [
    { I: MapPin, t: "Official Address", d: BUSINESS.address, s: "Deliveries in Islamabad & Rawalpindi" },
    { I: Phone, t: "Official WhatsApp / Phone", d: BUSINESS.phoneDisplay, href: waLink(WA_MESSAGES.general) },
    { I: Mail, t: "Official Email", d: BUSINESS.email, href: `mailto:${BUSINESS.email}` },
    { I: Clock, t: "Working Hours", d: BUSINESS.hours[0], s: BUSINESS.hours[1] },
  ];
  return (
    <>
      <PageHeader image="/images/lifestyle/green-fields.webp" eyebrow="We Are Here To Help" title="Contact Pure Harvest Organics" intro="We deliver exclusively across Islamabad & Rawalpindi. Have questions about our harvest, delivery schedule, or custom orders? Reach out directly via WhatsApp!" crumbs={[{ label: "Contact" }]} />
      <div className="container-x grid grid-cols-1 gap-10 py-16 lg:grid-cols-[1fr_1.2fr] md:py-24">
        <ul className="space-y-4">
          {items.map(({ I, t, d, s, href }) => (
            <li key={t} className="flex gap-5 rounded-[28px] border border-forest-900/10 bg-white p-6">
              <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-forest-800 text-gold-300"><I className="size-5" /></span>
              <div className="min-w-0">
                <p className="label">{t}</p>
                {href ? <a href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" className="font-display text-2xl [overflow-wrap:anywhere] hover:text-forest-600">{d}</a> : <p className="font-display text-2xl [overflow-wrap:anywhere]">{d}</p>}
                {s && <p className="mt-1 text-sm text-muted">{s}</p>}
              </div>
            </li>
          ))}
        </ul>
        <ContactForm />
      </div>
    </>
  );
}
