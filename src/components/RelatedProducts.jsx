import Link from "next/link";
import { wixClientServer } from "@/lib/wixClientServer";
import { toCard } from "@/lib/homeProducts";
import { ProductCard, LINK } from "@/components/ui";

export default async function RelatedProducts({ categoryId, categorySlug, currentProductId }) {
  let items = [];
  try {
    const wixClient = await wixClientServer();
    const res = await wixClient.products
      .queryProducts()
      .eq("collectionIds", categoryId)
      .ne("_id", currentProductId)
      .limit(4)
      .find();
    items = res.items;
    // A small category may hold only this product: show the newest ones instead
    if (!items.length) {
      const newest = await wixClient.products
        .queryProducts()
        .ne("_id", currentProductId)
        .descending("numericId")
        .limit(4)
        .find();
      items = newest.items;
    }
    items = items.map(toCard);
  } catch (e) {
    console.error("Failed to load related products:", e);
  }

  if (!items.length) return null;

  return (
    <section className="pt-20">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 mb-7">
        <h2 className="text-[28px] sm:text-[34px] font-semibold leading-tight tracking-[-0.04em]">You may also like</h2>
        <Link href={categorySlug ? `/list?cat=${categorySlug}` : "/shop"} className={`${LINK} py-2.5`}>
          View all
        </Link>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-3 sm:gap-x-5 gap-y-8">
        {items.map((p) => (
          <ProductCard key={p.id} product={p} imageClass="aspect-[1/1.15]" />
        ))}
      </div>
    </section>
  );
}
