import { unstable_cache } from "next/cache";
import { wixClientServer } from "@/lib/wixClientServer";

const FEATURED_LIMIT = 4;
// One lead photo + four cards
const NEW_ARRIVALS_LIMIT = 5;

export const formatPrice = (value) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: Number.isInteger(+value) ? 0 : 2,
  }).format(+value);

// Wix returns up to 4000px originals; ask its CDN for a size we can use
export const resize = (url) => url.replace(/\/fit\/w_\d+,h_\d+/, "/fit/w_1200,h_1200");

// Keep only what the home page renders, so the cache stays small
export const toCard = (item) => {
  const full = item.price?.price ?? 0;
  const sale = item.price?.discountedPrice ?? full;
  const onSale = sale < full;
  return {
    id: item._id,
    variantId: item.variants?.[0]?._id,
    stock: item.stock?.quantity,
    slug: item.slug,
    name: item.name,
    images: (item.media?.items || []).map((m) => m.image?.url).filter(Boolean).map(resize),
    price: formatPrice(sale),
    oldPrice: onSale ? formatPrice(full) : null,
    percentOff: onSale ? Math.round(((full - sale) / full) * 100) : 0,
  };
};

export const getFeaturedProducts = unstable_cache(
  async () => {
    const wixClient = await wixClientServer();
    const { items } = await wixClient.products
      .queryProducts()
      .eq("collectionIds", process.env.FEATURED_PRODUCT_CATEGORY_ID)
      .limit(FEATURED_LIMIT)
      .find();
    return items.map(toCard);
  },
  ["home-featured"],
  { revalidate: 300 }
);

// Clothing collections only (by slug), so the section stays about fashion
const CLOTHING_SLUGS = ["t-shirts", "outerwear", "shose", "accessories"];
// Products kept out of New arrivals because their photo doesn't suit the section
const HIDDEN_NAMES = ["Classic Piqué Polo"];

// numericId grows with creation time, so descending = newest first
export const getNewArrivals = unstable_cache(
  async (excludeIds) => {
    const wixClient = await wixClientServer();
    const { items: collections } = await wixClient.collections.queryCollections().find();
    const clothingIds = collections.filter((c) => CLOTHING_SLUGS.includes(c.slug)).map((c) => c._id);
    let query = wixClient.products.queryProducts();
    if (clothingIds.length) query = query.hasSome("collectionIds", clothingIds);
    const { items } = await query
      .descending("numericId")
      .limit(NEW_ARRIVALS_LIMIT + excludeIds.length + HIDDEN_NAMES.length)
      .find();
    return items
      .filter((item) => !excludeIds.includes(item._id) && !HIDDEN_NAMES.includes(item.name))
      .slice(0, NEW_ARRIVALS_LIMIT)
      .map(toCard);
  },
  ["home-new-arrivals-clothing-v2"],
  { revalidate: 300 }
);

export const getProductsBySlugs = unstable_cache(
  async (slugs) => {
    const wixClient = await wixClientServer();
    const { items } = await wixClient.products
      .queryProducts()
      .hasSome("slug", slugs)
      .find();
    return items.map(toCard);
  },
  ["home-by-slug"],
  { revalidate: 300 }
);
