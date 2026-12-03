import { StoreHero, StoreCategories, WhyStrip, BestSellers, ReviewsStrip, WhatsAppFloat } from "@/components/home/Storefront";
import { FieldToTable } from "@/components/home/FieldToTable";
import { Offers } from "@/components/home/Offers";

export default function Home() {
  return (
    <>
      <StoreHero />
      <StoreCategories />
      <WhyStrip />
      <BestSellers />
      <ReviewsStrip />
      <FieldToTable />
      <Offers />
      <WhatsAppFloat />
    </>
  );
}
