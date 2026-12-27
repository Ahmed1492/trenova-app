import { Suspense } from "react";
import CategoryList, { CategorySkeleton } from "@/components/CategoryList";
import HomeHero from "@/components/HomeHero";
import {
  FeaturedProducts,
  HomeProductsSkeleton,
  NewArrivals,
} from "@/components/HomeProducts";
import { PAGE, PerksStrip, SectionHead } from "@/components/ui";
import { HeroSkeleton } from "@/components/Skeletons";

export default function HomePage() {
  return (
    <main className={`${PAGE} pt-5 sm:pt-6 pb-24`}>
      <Suspense fallback={<HeroSkeleton />}>
        <HomeHero />
      </Suspense>

      <section className="pt-16 lg:pt-20">
        <SectionHead title="Shop by category" href="/list?cat=all-products" link="All categories" />
        <Suspense fallback={<CategorySkeleton />}>
          <CategoryList />
        </Suspense>
      </section>

      <section className="pt-16 lg:pt-20">
        <SectionHead title="Featured products" href="/shop" link="View all" />
        <Suspense fallback={<HomeProductsSkeleton />}>
          <FeaturedProducts />
        </Suspense>
      </section>

      <section className="pt-16 lg:pt-20">
        <SectionHead title="New arrivals" href="/shop" link="View all" />
        <Suspense fallback={<HomeProductsSkeleton />}>
          <NewArrivals />
        </Suspense>
      </section>

      <PerksStrip className="mt-16 lg:mt-20" />
    </main>
  );
}
