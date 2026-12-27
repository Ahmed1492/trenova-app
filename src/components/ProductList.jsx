import { wixClientServer } from "@/lib/wixClientServer";
import { unstable_cache } from "next/cache";
import { toCard } from "@/lib/homeProducts";
import { ProductCard } from "@/components/ui";
import Pagination from "./Pagination";
import { loadCategories } from "@/lib/categories";

const PER_PAGE = 9;

// Cached for 5 minutes, keyed by every query parameter
const getCachedProducts = unstable_cache(
  async ({ categoryId, saleId, newOnly, limit, name, type, min, max, sortBy, page }) => {
    const wixClient = await wixClientServer();
    const perPage = limit || PER_PAGE;
    const pageNumber = Math.max(0, parseInt(page, 10) || 0);

    let query = wixClient.products.queryProducts();
    // contains (not startsWith): "chair" finds "Comfy Accent Chair"
    if (name) query = query.contains("name", name);
    query = query
      // "On sale only": the product must be in this category and in Sale
      .hasAll("collectionIds", saleId ? [categoryId, saleId] : [categoryId])
      .hasSome("productType", type ? [type] : ["physical", "digital"])
      .ge("priceData.price", Number(min) || 0)
      .le("priceData.price", Number(max) || 999999)
      .limit(perPage)
      .skip(pageNumber * perPage);

    // "New in the last 30 days": numericId is the creation time in microseconds
    if (newOnly) {
      query = query.ge("numericId", String((Date.now() - 30 * 24 * 60 * 60 * 1000) * 1000));
    }

    if (sortBy) {
      const [dir, field] = sortBy.split(" ");
      query = dir === "asc" ? query.ascending(field) : query.descending(field);
    } else {
      // numericId grows with creation time, so this is newest first
      query = query.descending("numericId");
    }

    const res = await query.find();
    return {
      items: res.items.map(toCard),
      total: res.totalCount ?? res.items.length,
      currentPage: pageNumber,
      hasPrev: res.hasPrev(),
      hasNext: res.hasNext(),
    };
  },
  ["product-list-v3"],
  { revalidate: 300 }
);

// The Sale collection holds exactly the discounted products
const saleCollectionId = async () =>
  (await loadCategories()).find((c) => c.slug === "category1" || /^sale$/i.test(c.name))?._id;

// header: optional render function that receives the result count
export default async function ProductList({ categoryId, limit, searchParams, header }) {
  let res;
  try {
    res = await getCachedProducts({
      categoryId,
      limit,
      name: searchParams?.name,
      type: searchParams?.Type,
      saleId: searchParams?.sale === "1" ? await saleCollectionId() : undefined,
      newOnly: searchParams?.new === "1",
      min: searchParams?.min,
      max: searchParams?.max,
      sortBy: searchParams?.SortBy,
      page: searchParams?.page,
    });
  } catch (error) {
    console.error("Failed to load products:", error);
  }

  const count = res?.total || 0;

  return (
    <div>
      {header?.(count)}
      {!res?.items?.length ? (
        <div className="py-20 text-center">
          <p className="text-xl font-semibold text-[#17131A]">No products found</p>
          <p className="mt-2 text-[#57505A]">Try a different category or price.</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-x-3 sm:gap-x-5 gap-y-8">
            {res.items.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
          {(res.hasPrev || res.hasNext) && (
            <Pagination currentPage={res.currentPage} hasPrev={res.hasPrev} hasNext={res.hasNext} />
          )}
        </>
      )}
    </div>
  );
}
