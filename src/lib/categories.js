import { unstable_cache } from "next/cache";
import { wixClientServer } from "@/lib/wixClientServer";

// Category cover photos (free Pexels photos, checked by eye), by collection slug
const pexels = (id) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=800`;
const CATEGORY_PHOTOS = {
  "all-products": pexels(4940756),
  featured: pexels(7024954),
  accessories: pexels(2986445),
  shose: pexels(2529148),
  home: pexels(4846106),
  "t-shirts": pexels(7679666),
  electronics: pexels(8004014),
  beauty: pexels(40557481),
  category1: pexels(5926461),
  outerwear: pexels(7026407),
  kitchen: pexels(30387000),
  fitness: pexels(669580),
  stationery: pexels(33136473),
  travel: pexels(5405596),
  kids: pexels(8924163),
  pets: pexels(7210639),
};

// Store collections with a photo each; shared by the API route, Shop and Category list
export const getCategories = unstable_cache(
  async () => {
    const wixClient = await wixClientServer();
    const cats = await wixClient.collections.queryCollections().find();
    return Promise.all(
      cats.items.map(async (item, index) => {
        let imageUrl =
          CATEGORY_PHOTOS[item.slug] ||
          (index === 0 && process.env.PRODUCT_CAT) ||
          item?.media?.mainMedia?.image?.url ||
          null;
        // A collection without its own picture uses its newest product's photo
        if (!imageUrl) {
          try {
            const { items } = await wixClient.products
              .queryProducts()
              .hasSome("collectionIds", [item._id])
              .descending("numericId")
              .limit(1)
              .find();
            imageUrl = items[0]?.media?.mainMedia?.image?.url || null;
          } catch {}
        }
        return { _id: item._id, name: item.name, slug: item.slug, imageUrl };
      })
    );
  },
  ["categories-v4"],
  { revalidate: 300 }
);

export const loadCategories = async () => {
  try {
    return await getCategories();
  } catch (error) {
    console.error("Failed to load categories:", error);
    return [];
  }
};

export { categoryLabel } from "@/lib/format";
