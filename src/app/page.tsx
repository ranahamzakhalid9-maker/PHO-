import { FieldToTable } from "@/components/home/FieldToTable";
import { Hero } from "@/components/home/Hero";
import { BrandStory, Marquee } from "@/components/home/BrandStory";
import { Categories } from "@/components/home/Categories";
import { Featured } from "@/components/home/Featured";
import { Signature } from "@/components/home/Signature";
import { WhyUs } from "@/components/home/WhyUs";
import { Offers } from "@/components/home/Offers";
import { Testimonials } from "@/components/home/Testimonials";

export default function Home() {
  return (
    <>
      <Hero />
      <Marquee />
      <BrandStory />
      <Categories />
      <Featured />
      <FieldToTable />
      <Signature />
      <WhyUs />
      <Offers />
      <Testimonials />
    </>
  );
}
