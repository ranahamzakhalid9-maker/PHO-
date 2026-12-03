import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { FaqList } from "@/components/home/FaqList";
import { FAQ } from "@/data/business";

export const metadata: Metadata = {
  title: "Frequently Asked Questions",
  description: "Answers about Pure Harvest flours, Desi Ghee, delivery in Islamabad & Rawalpindi and ordering.",
  alternates: { canonical: "/faq" },
};

const ld = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
};

export default function FaqPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <PageHeader image="/images/lifestyle/wheat-sky.webp" eyebrow="Got Questions?" title="Frequently Asked Questions" crumbs={[{ label: "FAQ" }]} />
      <div className="container-x py-16 md:py-24"><FaqList /></div>
    </>
  );
}
