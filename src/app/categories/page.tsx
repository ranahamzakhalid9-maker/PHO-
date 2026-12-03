import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { Categories } from "@/components/home/Categories";

export const metadata: Metadata = {
  title: "Organic Categories",
  description: "Explore our wide range of 100% organic products, carefully selected for you.",
  alternates: { canonical: "/categories" },
};

export default function CategoriesPage() {
  return (
    <>
      <PageHeader image="/images/lifestyle/wheat-grains.webp" eyebrow="Our Categories" title="Shop by Category" intro="Explore our wide range of 100% organic products, carefully selected for you." crumbs={[{ label: "Categories" }]} />
      <Categories />
    </>
  );
}
