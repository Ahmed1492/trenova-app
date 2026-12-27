import { Suspense } from "react";
import Link from "next/link";
import CategoryPicker from "@/components/CategoryPicker";
import ProductList from "@/components/ProductList";
import FilterRail, { SortSelect } from "@/components/FilterRail";
import { PAGE, ProductGridSkeleton, LINK } from "@/components/ui";
import { loadCategories, categoryLabel } from "@/lib/categories";

export const metadata = { title: "Shop | Trenova" };

export default async function ShopPage({ searchParams }) {
  const categories = await loadCategories();
  const slug = searchParams?.cat || "all-products";
  const active = categories.find((c) => c.slug === slug) || categories[0];
  const categoryId = active?._id || process.env.FEATURED_PRODUCT_CATEGORY_ID;
  const search = searchParams?.name;

  return (
    <main className={`${PAGE} pt-10 pb-24 text-[#17131A]`}>
      <h1 className="text-[36px] sm:text-[44px] font-semibold leading-none tracking-[-0.04em]">Our shop</h1>
      <p className="mt-2.5 text-[#57505A]">New arrivals every week.</p>
      <div className="pt-6 mb-8">
        <CategoryPicker key={active?.slug} categories={categories} basePath="/shop" activeSlug={active?.slug} />
      </div>

      <div className="flex flex-col lg:flex-row gap-10">
        <aside className="lg:w-[230px] flex-shrink-0" aria-label="Filters">
          <FilterRail />
        </aside>

        <section className="flex-1 min-w-0" aria-label="Products">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-7">
            <div>
              <h2 className="text-[28px] sm:text-[32px] font-semibold leading-tight tracking-[-0.04em]">
                {search ? `Results for "${search}"` : categoryLabel(active?.name || "All products")}
              </h2>
              {search && (
                <Link href={`/shop?cat=${slug}`} className={`${LINK} inline-block mt-1`}>
                  Clear search
                </Link>
              )}
            </div>
            <SortSelect />
          </div>

          <Suspense key={JSON.stringify(searchParams)} fallback={<ProductGridSkeleton count={9} />}>
            <ProductList categoryId={categoryId} searchParams={searchParams} />
          </Suspense>
        </section>
      </div>
    </main>
  );
}
