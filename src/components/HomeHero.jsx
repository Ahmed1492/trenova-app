import Image from "next/image";
import Link from "next/link";
import Icon from "@/components/Icon";
import { getProductsBySlugs } from "@/lib/homeProducts";

const STORE_PHOTO =
  "https://images.pexels.com/photos/3965545/pexels-photo-3965545.jpeg?auto=compress&cs=tinysrgb&w=1920";

// Products used by the small tiles. `image` is the index in the product's gallery.
const DEAL = { slug: "vetra-bag", image: 0 };
const PHOTO = { slug: "lunara-1", image: 0 };

const pick = (products, { slug, image }) => {
  const product = products.find((p) => p.slug === slug);
  if (!product) return null;
  return { ...product, src: product.images[image] || product.images[0] };
};

// Studio hero: a big photo tile, a pink headline tile and two small tiles
export default async function HomeHero() {
  let products = [];
  try {
    products = await getProductsBySlugs([DEAL.slug, PHOTO.slug]);
  } catch (error) {
    console.error("Failed to load hero products:", error);
  }
  const deal = pick(products, DEAL);
  const photo = pick(products, PHOTO);

  return (
    <section className="grid grid-cols-2 lg:grid-cols-4 lg:grid-rows-[250px_250px] gap-3 sm:gap-3.5">
      {/* Big photo */}
      <div className="col-span-2 lg:row-span-2 relative min-h-[300px] rounded-[20px] overflow-hidden bg-[#E9EAEE]">
        <Image
          src={STORE_PHOTO}
          alt="Bright clothing store with a rail of clothes and plants"
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 640px"
          className="object-cover"
        />
        <span className="absolute left-4 bottom-4 rounded-[10px] bg-white px-3.5 py-2 text-sm font-semibold">
          Winter collection · new this week
        </span>
      </div>

      {/* Headline */}
      <div className="col-span-2 rounded-[20px] bg-[#D02E64] text-white p-7 sm:p-9 flex flex-col justify-between gap-7">
        <h1 className="text-[36px] sm:text-[44px] xl:text-[50px] font-semibold leading-[1.02]">
          Wear it better.
          <br />
          Up to 50% off.
        </h1>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/deals"
            className="inline-flex items-center gap-2 min-h-[48px] px-6 rounded-xl bg-white text-[#17131A] text-[15px] font-semibold hover:bg-[#FFE9F0] transition-colors"
          >
            Shop the sale <Icon name="arrow" size={16} />
          </Link>
          <Link
            href="/shop"
            className="inline-flex items-center min-h-[48px] px-6 rounded-xl border border-white/55 text-white text-[15px] font-semibold hover:bg-white/10 transition-colors"
          >
            New arrivals
          </Link>
        </div>
      </div>

      {/* Deal of the week, from real store prices */}
      {deal ? (
        <Link
          href={`/product/${deal.slug}`}
          className="group min-h-[200px] rounded-[20px] bg-[#FFD9E5] p-6 flex flex-col justify-between hover:bg-[#FFCCDC] transition-colors"
        >
          <span className="text-[13px] font-semibold tracking-[0.06em] uppercase">
            {deal.percentOff > 0 ? "Deal of the week" : "Pick of the week"}
          </span>
          <span>
            <span className="block text-[44px] sm:text-[52px] font-semibold tracking-[-0.05em] leading-none">
              {deal.percentOff > 0 ? `-${deal.percentOff}%` : deal.price}
            </span>
            <span className="mt-2 block text-[15px] font-medium">
              {deal.name}
              {deal.percentOff > 0 ? `, now ${deal.price}` : ""}
            </span>
          </span>
        </Link>
      ) : (
        <div className="min-h-[200px] rounded-[20px] bg-[#FFD9E5]" />
      )}

      {/* Product photo */}
      {photo ? (
        <Link
          href={`/product/${photo.slug}`}
          className="group relative min-h-[200px] rounded-[20px] overflow-hidden bg-[#E9EAEE]"
        >
          <Image
            src={photo.src}
            alt={photo.name}
            fill
            sizes="(max-width: 1024px) 50vw, 320px"
            className="object-cover transition-transform duration-500 motion-safe:group-hover:scale-105"
          />
          <span className="absolute left-3.5 bottom-3.5 rounded-[10px] bg-white px-3 py-2 text-sm font-semibold">
            {photo.name} <span className="text-[#B8234F]">{photo.price}</span>
          </span>
        </Link>
      ) : (
        <div className="min-h-[200px] rounded-[20px] bg-white" />
      )}
    </section>
  );
}
