import { unstable_cache } from "next/cache";
import { wixClientServer } from "@/lib/wixClientServer";
import { connectDB } from "@/lib/db";
import { Comment } from "@/lib/models";

// Real store data for marketing pages (Deals, About), so they never show
// invented numbers or placeholder products. Cached for 5 minutes.

const money = (value) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: Number.isInteger(+value) ? 0 : 2,
  }).format(+value);

const toCard = (item) => {
  const full = item.price?.price ?? 0;
  const sale = item.price?.discountedPrice ?? full;
  const onSale = sale < full;
  return {
    id: item._id,
    slug: item.slug,
    name: item.name,
    variantId: item.variants?.[0]?._id,
    stock: item.stock?.quantity ?? 0,
    image: item.media?.mainMedia?.image?.url || item.media?.items?.[0]?.image?.url || null,
    price: money(sale),
    oldPrice: onSale ? money(full) : null,
    percentOff: onSale ? Math.round(((full - sale) / full) * 100) : 0,
    collectionIds: item.collectionIds || [],
  };
};

const loadCatalog = unstable_cache(
  async () => {
    const wixClient = await wixClientServer();
    const items = [];
    let page = await wixClient.products.queryProducts().limit(100).find();
    items.push(...page.items);
    while (page.hasNext()) {
      page = await page.next();
      items.push(...page.items);
    }
    const { items: collections } = await wixClient.collections.queryCollections().find();
    return {
      products: items.map(toCard),
      collections: collections.map((c) => ({ id: c._id, slug: c.slug, name: c.name })),
    };
  },
  ["store-catalog"],
  { revalidate: 300 }
);

export async function getCatalog() {
  try {
    return await loadCatalog();
  } catch (e) {
    console.log(e);
    return { products: [], collections: [] };
  }
}

// Discounted products first (biggest discount first), then the "sales" collection
export async function getSaleProducts() {
  const { products, collections } = await getCatalog();
  const salesIds = collections
    .filter((c) => /sale/i.test(c.name) || /sale/i.test(c.slug) || c.slug === "category1")
    .map((c) => c.id);
  return products
    .filter((p) => p.percentOff > 0 || p.collectionIds.some((id) => salesIds.includes(id)))
    .sort((a, b) => b.percentOff - a.percentOff);
}

export async function getStoreStats() {
  const { products, collections } = await getCatalog();
  let reviews = 0;
  let rating = null;
  try {
    await connectDB();
    const [agg] = await Comment.aggregate([
      { $match: { starsNumber: { $gte: 1 } } },
      { $group: { _id: null, count: { $sum: 1 }, avg: { $avg: "$starsNumber" } } },
    ]);
    if (agg) {
      reviews = agg.count;
      rating = Math.round(agg.avg * 10) / 10;
    }
  } catch (e) {
    console.log(e);
  }
  return {
    products: products.length,
    // "All Products" is a built-in collection, not a real category
    categories: collections.filter((c) => c.slug !== "all-products").length,
    reviews,
    rating,
    photos: products.filter((p) => p.image).slice(0, 4),
  };
}
