import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { BUSINESS, PRICING } from "@/data/business";
import { waLink } from "@/lib/whatsapp";

export const metadata: Metadata = {
  title: "Delivery, Payment & Returns",
  description: "Delivery areas, charges, payment methods and returns at Pure Harvest Organic.",
  alternates: { canonical: "/policies" },
};

export default function PoliciesPage() {
  const S = ({ id, title, children }: { id: string; title: string; children: React.ReactNode }) => (
    <section id={id} className="scroll-mt-28 border-t border-forest-900/10 py-12">
      <h2 className="font-display text-4xl">{title}</h2>
      <div className="mt-5 max-w-3xl space-y-4 text-[15px] leading-relaxed text-forest-900/80">{children}</div>
    </section>
  );
  return (
    <>
      <PageHeader eyebrow="Store Policies" title="Delivery, Payment & Returns" crumbs={[{ label: "Policies" }]} />
      <div className="container-x pb-24">
        <S id="delivery" title="Delivery">
          <p>We only deliver in <b>Islamabad and Rawalpindi</b>.</p>
          <ul className="list-disc space-y-1 pl-5">
            <li>{PRICING.deliveryLabels.standard.title} ({PRICING.deliveryLabels.standard.eta}): <b>Rs. {PRICING.delivery.standard}</b></li>
            <li>{PRICING.deliveryLabels.express.title} ({PRICING.deliveryLabels.express.eta}): <b>Rs. {PRICING.delivery.express}</b></li>
          </ul>
          <p>Delivery charges and available delivery options may vary depending on the location and order.</p>
        </S>
        <S id="payment" title="Payment">
          <p><b>Cash on Delivery (COD)</b> — pay in cash upon parcel delivery.</p>
          <p><b>Easypaisa / JazzCash</b> — after you place your order, our team contacts you with wallet payment details. Orders paid this way are dispatched once the payment is confirmed by our team.</p>
          <p>Card payments are not available at this time.</p>
        </S>
        <S id="returns" title="Returns">
          <p>Our store displays a <b>7-Day Return Guarantee</b>. For a return or any issue with your order, please contact us on WhatsApp at <a className="font-bold underline" href={waLink("Assalam-o-Alaikum, I need help with a return for my Pure Harvest order.")} target="_blank" rel="noopener noreferrer">{BUSINESS.phoneLocal}</a> or email <a className="font-bold underline" href={`mailto:${BUSINESS.email}`}>{BUSINESS.email}</a> with your order ID.</p>
        </S>
        <S id="privacy" title="Your data">
          <p>When you place an order we store the details needed to deliver it — your name, phone number, delivery address, optional email and the items ordered — so our team can confirm, dispatch and support your order. If you sign in, your orders are linked to your account so you can see your order history.</p>
          <p>Your cart, wishlist and (if you choose) saved delivery address are stored in your browser on this device. Questions about your data: {BUSINESS.email}.</p>
        </S>
      </div>
    </>
  );
}
