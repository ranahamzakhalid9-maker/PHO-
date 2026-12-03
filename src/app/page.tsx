import { StoreHero, StoreCategories, WhyStrip, BestSellers, ReviewsStrip, WhatsAppFloat } from "@/components/home/Storefront";
import { FieldToTable } from "@/components/home/FieldToTable";
import { Offers } from "@/components/home/Offers";
import { StoryIntro } from "@/components/story/StoryIntro";

export default function Home() {
  return (
    <>
      <StoryIntro />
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
